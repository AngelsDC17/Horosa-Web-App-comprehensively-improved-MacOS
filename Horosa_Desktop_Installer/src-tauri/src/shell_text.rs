//! 壳层原生文案(菜单栏 / rfd 原生对话框 / 系统通知横幅 / 原生窗口标题)随界面语言(简体 / 繁体 / 英文)。
//!
//! 文案单源 = `shell_strings.json`(id → 简体 / 繁体 / 英文,都由表给出,壳里不做转换;繁体一栏由前端 jest 与页面显示层转换器逐字比对)。
//! 页面开机与切换显示语言时调 `set_shell_script_command` 告诉壳当前档;壳记下(下次开机首帧前就按这一档建菜单)并重建菜单。
//! 对话框在弹出那一刻按当前档取文案。壳自带三页(启动器 / 偏好 / 诊断)的网页文字由 `web/shell_script.js` 按档就地转(建窗注入档位 + 切换时推送)。壳自己拼进去的动态细节(错误原文、更新说明)不在表里,照原样显示。

use super::*;

const SHELL_STRINGS_JSON: &str = include_str!("../shell_strings.json");
const SHELL_SCRIPT_FILE: &str = "shell_script";

#[derive(Debug, Clone, Deserialize)]
struct ShellString {
    hans: String,
    hant: String,
    en: String,
}

/// 界面显示语言档(与页面的三档同名:hans / hant / en)
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
#[repr(u8)]
pub(crate) enum ShellScript {
    Hans = 0,
    Hant = 1,
    En = 2,
}

impl ShellScript {
    pub(crate) fn parse(s: &str) -> Option<Self> {
        match s {
            "hans" => Some(Self::Hans),
            "hant" => Some(Self::Hant),
            "en" => Some(Self::En),
            _ => None,
        }
    }

    pub(crate) fn as_str(self) -> &'static str {
        match self {
            Self::Hans => "hans",
            Self::Hant => "hant",
            Self::En => "en",
        }
    }
}

static SHELL_TABLE: std::sync::OnceLock<HashMap<String, ShellString>> = std::sync::OnceLock::new();
static SHELL_SCRIPT: std::sync::atomic::AtomicU8 =
    std::sync::atomic::AtomicU8::new(ShellScript::Hans as u8);

fn shell_table() -> &'static HashMap<String, ShellString> {
    SHELL_TABLE.get_or_init(|| {
        let raw: HashMap<String, serde_json::Value> =
            serde_json::from_str(SHELL_STRINGS_JSON).unwrap_or_default();
        raw.into_iter()
            .filter(|(k, _)| !k.starts_with('_'))
            .filter_map(|(k, v)| {
                serde_json::from_value::<ShellString>(v)
                    .ok()
                    .map(|s| (k, s))
            })
            .collect()
    })
}

pub(crate) fn shell_script() -> ShellScript {
    match SHELL_SCRIPT.load(Ordering::Relaxed) {
        1 => ShellScript::Hant,
        2 => ShellScript::En,
        _ => ShellScript::Hans,
    }
}

/// 换档;返回档有没有变
pub(crate) fn set_shell_script(script: ShellScript) -> bool {
    SHELL_SCRIPT.swap(script as u8, Ordering::Relaxed) != script as u8
}

/// 按当前档取文案;表里没有这个 id 时回 id 本身(单测保证所有调用点的 id 都在表里)
pub(crate) fn shell_text(id: &str) -> String {
    shell_text_in(id, shell_script())
}

pub(crate) fn shell_text_in(id: &str, script: ShellScript) -> String {
    match shell_table().get(id) {
        Some(s) => match script {
            ShellScript::Hans => s.hans.clone(),
            ShellScript::Hant => s.hant.clone(),
            ShellScript::En => s.en.clone(),
        },
        None => id.to_string(),
    }
}

/// 模板 + 占位符一次替换(`{key}`;代入的内容里再出现的花括号不会被二次替换)
pub(crate) fn shell_text_fmt(id: &str, args: &[(&str, &str)]) -> String {
    fill_placeholders(&shell_text(id), args)
}

/// 会被原生对话框直接展示的错误原因。错误本身一律写简体(页面按原文判断、由页面显示层转),只在进对话框那一刻换写法。
const ERROR_TEXT_IDS: &[&str] = &[
    "err.busy",
    "err.no_main_window",
    "err.no_session",
    "err.permission",
    "err.update_busy",
    "err.update_no_app_sha",
    "err.update_no_runtime_sha",
    "err.update_review_blocked",
];

/// 错误原文 → 当前档的写法:认得的几句换掉,其余(系统错误、路径)照原样
pub(crate) fn shell_error_text(raw: &str) -> String {
    error_text_in(raw, shell_script())
}

pub(crate) fn error_text_in(raw: &str, script: ShellScript) -> String {
    let mut out = raw.to_string();
    for id in ERROR_TEXT_IDS {
        let from = shell_text_in(id, ShellScript::Hans);
        let to = shell_text_in(id, script);
        // 至多一个占位符:前后两截都对上才换,中间那截(路径等)照原样
        let (from_head, from_tail) = split_hole(&from);
        let (to_head, to_tail) = split_hole(&to);
        let Some(at) = out.find(from_head) else {
            continue;
        };
        let mid_at = at + from_head.len();
        let Some(mid_len) = out[mid_at..].find(from_tail) else {
            continue;
        };
        let mid = out[mid_at..mid_at + mid_len].to_string();
        let rest = out[mid_at + mid_len + from_tail.len()..].to_string();
        out = format!("{}{to_head}{mid}{to_tail}{rest}", &out[..at]);
    }
    out
}

fn split_hole(template: &str) -> (&str, &str) {
    match (template.find('{'), template.find('}')) {
        (Some(a), Some(b)) if a < b => (&template[..a], &template[b + 1..]),
        _ => (template, ""),
    }
}

pub(crate) fn fill_placeholders(template: &str, args: &[(&str, &str)]) -> String {
    let mut out = String::with_capacity(template.len() + 32);
    let mut rest = template;
    while let Some(open) = rest.find('{') {
        out.push_str(&rest[..open]);
        let after = &rest[open + 1..];
        match after.find('}') {
            Some(close) => {
                let key = &after[..close];
                if let Some((_, v)) = args.iter().find(|(k, _)| *k == key) {
                    out.push_str(v);
                } else {
                    out.push('{');
                    out.push_str(key);
                    out.push('}');
                }
                rest = &after[close + 1..];
            }
            None => {
                out.push_str(&rest[open..]);
                rest = "";
            }
        }
    }
    out.push_str(rest);
    out
}

/// 主窗口标题:英文档写英文名;其余照应用名
pub(crate) fn main_window_title() -> String {
    match shell_script() {
        ShellScript::En => shell_text("win.main"),
        _ => APP_NAME.to_string(),
    }
}

fn shell_script_path(app: &AppHandle) -> Option<PathBuf> {
    app.path()
        .app_config_dir()
        .ok()
        .map(|d| d.join(SHELL_SCRIPT_FILE))
}

/// 开机时读上次记下的档(菜单在首帧前就按这一档建);读不到 = 简体
pub(crate) fn load_persisted_shell_script(app: &AppHandle) {
    let script = shell_script_path(app)
        .and_then(|p| fs::read_to_string(p).ok())
        .and_then(|s| ShellScript::parse(s.trim()))
        .unwrap_or(ShellScript::Hans);
    set_shell_script(script);
}

fn shell_script_mode_str() -> &'static str {
    shell_script().as_str()
}

/// 壳自带三页(启动器 / 偏好设置 / 诊断中心)不在主应用里,由 `web/shell_script.js` 就地换成当前档:
/// 建窗时经初始化脚本把当前档交给页面(首帧前就知道,免得先闪简体)
pub(crate) fn shell_script_init_script() -> String {
    format!(
        "window.__HOROSA_SHELL_SCRIPT = {:?};",
        shell_script_mode_str()
    )
}

/// 页面载入后再确认一次档位(建窗注入的档在页面重新载入时可能已过时)
#[tauri::command]
pub(crate) fn get_shell_script_command() -> String {
    shell_script_mode_str().to_string()
}

/// 切换显示语言时,已开着的壳自带页面跟着换(主窗口此刻若是主应用,只是写一个全局量,不影响主应用自己的显示层)
fn push_shell_script_to_pages(app: &AppHandle) {
    let m = shell_script_mode_str();
    let js = format!(
        "window.__HOROSA_SHELL_SCRIPT = {m:?}; if (window.HorosaShellScript) window.HorosaShellScript.setMode({m:?});"
    );
    for label in [
        MAIN_WINDOW_LABEL,
        PREFERENCES_WINDOW_LABEL,
        DIAGNOSTICS_WINDOW_LABEL,
    ] {
        if let Some(window) = app.get_webview_window(label) {
            let _ = window.eval(&js);
        }
    }
}

/// 页面告诉壳当前显示语言(hans / hant / en):记下、重建菜单。档没变时什么都不做
#[tauri::command]
pub(crate) fn set_shell_script_command(
    app: AppHandle,
    mode: String,
) -> std::result::Result<(), String> {
    let script = ShellScript::parse(&mode).ok_or_else(|| format!("unknown script mode: {mode}"))?;
    if !set_shell_script(script) {
        return Ok(());
    }
    if let Some(path) = shell_script_path(&app) {
        if let Some(dir) = path.parent() {
            let _ = fs::create_dir_all(dir);
        }
        let _ = fs::write(path, script.as_str());
    }
    push_shell_script_to_pages(&app);
    let menu = build_menu(&app).map_err(|e| format!("build menu: {e}"))?;
    app.set_menu(menu).map_err(|e| format!("set menu: {e}"))?;
    // 已开着的窗口标题跟着换(新开的窗口建窗时就按当前档取)
    if let Some(window) = app.get_webview_window(MAIN_WINDOW_LABEL) {
        let _ = window.set_title(&main_window_title());
    }
    for (label, id) in [
        (PREFERENCES_WINDOW_LABEL, "win.preferences"),
        (DIAGNOSTICS_WINDOW_LABEL, "win.diagnostics"),
    ] {
        if let Some(window) = app.get_webview_window(label) {
            let _ = window.set_title(&shell_text(id));
        }
    }
    Ok(())
}

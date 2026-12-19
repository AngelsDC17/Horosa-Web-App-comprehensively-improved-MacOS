//! 壳层原生文案(菜单栏 / rfd 原生对话框 / 系统通知横幅 / 原生窗口标题)随界面语言(简体 / 繁体 / 英文)。
//!
//! 文案单源 = `shell_strings.json`(id → 简体 / 繁体 / 英文,都由表给出,壳里不做转换;繁体一栏由前端 jest 与页面显示层转换器逐字比对)。
//! 页面开机与切换显示语言时调 `set_shell_script_command` 告诉壳当前档;壳记下(下次开机首帧前就按这一档建菜单)并重建菜单。
//! 对话框在弹出那一刻按当前档取文案。壳自带三页(启动器 / 偏好 / 诊断)的网页文字由 `web/shell_script.js` 按档就地转(建窗注入档位 + 切换时推送)。壳自己拼进去的动态细节(错误原文、更新说明)不在表里,照原样显示。

use super::*;

const SHELL_STRINGS_JSON: &str = include_str!("../shell_strings.json");
pub(crate) const SHELL_SCRIPT_FILE: &str = "shell_script";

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

/// 安装器「安装类型」一步选的应用界面语言:在图形安装器里选了某种语言时,安装器的小包在共享目录写下
/// 「档(hans / hant / en)+ 换行 + 一次性编号」,文件交给当时坐在屏幕前装的那个账户;
/// 选「保持现在的设置」、命令行安装、没人登录时都不写。只有这个文件的主人采用它 —— 别的账户各照各的。
pub(crate) const INSTALLER_UI_LANGUAGE_FILE: &str = "installer-ui-language.txt";
/// 本机已采用过的那次安装器选择的编号(在应用配置目录;同一编号只采用一次)
const INSTALLER_UI_LANGUAGE_APPLIED_FILE: &str = "installer_ui_language_applied";

/// 此次开机看到的安装器选择编号(交给页面:页面没采用过这个编号就采用一次壳当前的档)
static INSTALLER_UI_CHOICE_ID: std::sync::Mutex<Option<String>> = std::sync::Mutex::new(None);

pub(crate) fn installer_ui_choice_id() -> Option<String> {
    INSTALLER_UI_CHOICE_ID.lock().ok().and_then(|g| g.clone())
}

pub(crate) fn set_installer_ui_choice_id(id: Option<String>) {
    if let Ok(mut g) = INSTALLER_UI_CHOICE_ID.lock() {
        *g = id;
    }
}

/// 解析安装器写下的选择:第一行档、第二行编号(只收字母数字与连字符,1..=64 字,原样交给页面脚本)
pub(crate) fn parse_installer_ui_choice(text: &str) -> Option<(ShellScript, String)> {
    let mut lines = text.lines().map(str::trim);
    let script = ShellScript::parse(lines.next()?)?;
    let id = lines.next()?;
    let ok = !id.is_empty()
        && id.len() <= 64
        && id.chars().all(|c| c.is_ascii_alphanumeric() || c == '-');
    ok.then(|| (script, id.to_string()))
}

/// 采用安装器选的界面语言(每次安装的选择只采用一次):共享目录里有选择、文件的主人是本账户(`uid`)、
/// 且编号与本账户已采用过的不同 → 把档写进界面语言记录、记下编号。之后在应用里切换语言照常保留,直到下一次安装另选。
/// 返回选择编号(新采用或早已采用过都回);没有选择、不是本账户装的、读不懂 → None,一切照旧。
pub(crate) fn apply_installer_ui_choice(
    config_dir: &Path,
    shared_root: &Path,
    uid: u32,
) -> Option<String> {
    use std::os::unix::fs::MetadataExt;
    let marker = shared_root.join(INSTALLER_UI_LANGUAGE_FILE);
    if fs::metadata(&marker).ok()?.uid() != uid {
        return None;
    }
    let text = fs::read_to_string(&marker).ok()?;
    let (script, id) = parse_installer_ui_choice(&text)?;
    let applied_path = config_dir.join(INSTALLER_UI_LANGUAGE_APPLIED_FILE);
    let applied = fs::read_to_string(&applied_path).unwrap_or_default();
    if applied.trim() != id {
        let _ = fs::create_dir_all(config_dir);
        if fs::write(config_dir.join(SHELL_SCRIPT_FILE), script.as_str()).is_err() {
            return None;
        }
        let _ = fs::write(&applied_path, &id);
    }
    Some(id)
}

/// 开机时读上次记下的档(菜单在首帧前就按这一档建)。先看安装器这次有没有选界面语言(见
/// `apply_installer_ui_choice`;选了就以它为准,只采用一次)。没有记录时:
/// - 这台 Mac 上用过本应用(有旧数据)→ 简体:老用户照旧,不因更新换了语言;
/// - 全新安装 → 跟系统首选语言(见 `script_for_languages`),并记下这一档。
///   页面开机时本地没存过显示语言,就用壳经初始化脚本交过去的这一档(`window.__HOROSA_SHELL_SCRIPT`);
///   安装器选过语言时还交选择编号(`window.__HOROSA_INSTALLER_SCRIPT_CHOICE`),页面没采用过这个编号就采用一次壳的档。
pub(crate) fn load_persisted_shell_script(app: &AppHandle) {
    if let Ok(config_dir) = app.path().app_config_dir() {
        let uid = unsafe { libc::getuid() };
        set_installer_ui_choice_id(apply_installer_ui_choice(
            &config_dir,
            &shared_assets_root(),
            uid,
        ));
    }
    let path = shell_script_path(app);
    if let Some(script) = path
        .as_ref()
        .and_then(|p| fs::read_to_string(p).ok())
        .and_then(|s| ShellScript::parse(s.trim()))
    {
        set_shell_script(script);
        return;
    }
    let script = if has_prior_app_state(app) {
        ShellScript::Hans
    } else {
        script_for_languages(&system_preferred_languages())
    };
    set_shell_script(script);
    if let Some(path) = path {
        if let Some(dir) = path.parent() {
            let _ = fs::create_dir_all(dir);
        }
        let _ = fs::write(path, script.as_str());
    }
}

/// 这台 Mac 上是否用过本应用:应用数据目录里有东西,或系统网页视图已为本应用存过数据
/// (页面的本地设置在那里)。判不准时宁可当「用过」—— 结果只是维持简体(改动前的行为)。
fn has_prior_app_state(app: &AppHandle) -> bool {
    let non_empty = |d: PathBuf| {
        fs::read_dir(d)
            .map(|mut it| it.next().is_some())
            .unwrap_or(false)
    };
    let paths = app.path();
    if paths.app_config_dir().map(non_empty).unwrap_or(true) {
        return true;
    }
    if paths.app_data_dir().map(non_empty).unwrap_or(true) {
        return true;
    }
    match paths.home_dir() {
        Ok(home) => home
            .join("Library/WebKit")
            .join(&app.config().identifier)
            .exists(),
        Err(_) => true,
    }
}

/// 按系统首选语言(从前往后)取第一种本应用有的:中文看书写体子标签(Hant → 繁体、Hans → 简体);
/// 没写书写体时看地区(港澳台 → 繁体,其余 → 简体;粤语不写书写体按繁体);英文 → 英文。
/// 一种都没有 → 英文(国际通用的退路)。与安装器同口径:「简体中文 + 地区香港」(zh-Hans-HK)仍是简体。
pub(crate) fn script_for_languages(langs: &[String]) -> ShellScript {
    for raw in langs {
        let tag = raw.trim().replace('_', "-").to_ascii_lowercase();
        let parts: Vec<&str> = tag.split('-').collect();
        let primary = parts.first().copied().unwrap_or("");
        let script = parts[1..]
            .iter()
            .find(|p| matches!(**p, "hans" | "hant"))
            .copied();
        let traditional_region = parts[1..].iter().any(|p| matches!(*p, "tw" | "hk" | "mo"));
        match (primary, script) {
            ("zh" | "yue", Some("hant")) => return ShellScript::Hant,
            ("zh" | "yue", Some(_)) => return ShellScript::Hans,
            ("zh", None) if traditional_region => return ShellScript::Hant,
            ("zh", None) => return ShellScript::Hans,
            ("yue", None) => return ShellScript::Hant,
            ("en", _) => return ShellScript::En,
            _ => {}
        }
    }
    ShellScript::En
}

/// 系统首选语言列表(系统设置 › 通用 › 语言与地区 的顺序,如 `zh-Hans-CN`、`en-US`)
#[cfg(target_os = "macos")]
pub(crate) fn system_preferred_languages() -> Vec<String> {
    use objc2::msg_send;
    use objc2::runtime::{AnyClass, AnyObject};
    let mut out = Vec::new();
    let Some(cls) = AnyClass::get(c"NSLocale") else {
        return out;
    };
    unsafe {
        let arr: *mut AnyObject = msg_send![cls, preferredLanguages];
        if arr.is_null() {
            return out;
        }
        let n: usize = msg_send![arr, count];
        for i in 0..n.min(16) {
            let s: *mut AnyObject = msg_send![arr, objectAtIndex: i];
            if s.is_null() {
                continue;
            }
            let p: *const std::os::raw::c_char = msg_send![s, UTF8String];
            if !p.is_null() {
                out.push(std::ffi::CStr::from_ptr(p).to_string_lossy().into_owned());
            }
        }
    }
    out
}

#[cfg(not(target_os = "macos"))]
pub(crate) fn system_preferred_languages() -> Vec<String> {
    Vec::new()
}

fn shell_script_mode_str() -> &'static str {
    shell_script().as_str()
}

/// 壳自带三页(启动器 / 偏好设置 / 诊断中心)不在主应用里,由 `web/shell_script.js` 就地换成当前档:
/// 建窗时经初始化脚本把当前档交给页面(首帧前就知道,免得先闪简体)
pub(crate) fn shell_script_init_script() -> String {
    let mut js = format!(
        "window.__HOROSA_SHELL_SCRIPT = {:?};",
        shell_script_mode_str()
    );
    // 安装器选过界面语言:交选择编号,主应用页面没采用过这个编号就采用一次上面的档(编号只含字母数字与连字符)
    if let Some(id) = installer_ui_choice_id() {
        js.push_str(&format!(
            " window.__HOROSA_INSTALLER_SCRIPT_CHOICE = {id:?};"
        ));
    }
    js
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

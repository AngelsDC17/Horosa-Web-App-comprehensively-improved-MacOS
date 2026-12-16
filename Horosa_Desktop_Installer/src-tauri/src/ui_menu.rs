//! 应用菜单。文案经 shell_text 按界面显示语言取(单源 shell_strings.json;系统自带项也给出文字,
//! 不给的话菜单库一律写英文);页面切换显示语言时重建。

use super::*;

/// 页面命令菜单项:(文案 id, 页面命令号, 快捷键)。命令号与快捷键必须与页面命令表一致(前端 jest 逐条比对)。
pub(crate) const PAGE_COMMAND_ITEMS: &[(&str, &str, Option<&str>)] = &[
    ("menu.chart_new", "chart.new", Some("CmdOrCtrl+N")),
    ("menu.chart_list", "charts.list", Some("CmdOrCtrl+O")),
    ("menu.case_list", "cases.list", Some("CmdOrCtrl+Shift+O")),
    ("menu.chart_save", "chart.save", Some("CmdOrCtrl+S")),
    ("menu.palette", "palette.open", Some("CmdOrCtrl+K")),
    ("menu.nav_back", "nav.back", Some("CmdOrCtrl+[")),
    ("menu.nav_forward", "nav.forward", Some("CmdOrCtrl+]")),
    ("menu.ai_open", "ai.open", Some("CmdOrCtrl+J")),
    ("menu.manual", "help.page", Some("CmdOrCtrl+Shift+/")),
    ("menu.shortcuts", "help.shortcuts", Some("CmdOrCtrl+/")),
];

fn page_command_item<R: Runtime>(
    app: &tauri::AppHandle<R>,
    command: &str,
) -> tauri::Result<MenuItem<R>> {
    let (text, id, keys) = PAGE_COMMAND_ITEMS
        .iter()
        .find(|(_, id, _)| *id == command)
        .expect("page command menu item is registered");
    MenuItem::with_id(
        app,
        format!("{MENU_PAGE_COMMAND_PREFIX}{id}"),
        &shell_text(text),
        true,
        *keys,
    )
}

/// 菜单事件 id → 页面命令号(只认登记过的,不把任意字符串拼进脚本)
pub(crate) fn page_command_of_menu_id(id: &str) -> Option<&'static str> {
    let command = id.strip_prefix(MENU_PAGE_COMMAND_PREFIX)?;
    PAGE_COMMAND_ITEMS
        .iter()
        .map(|(_, c, _)| *c)
        .find(|c| *c == command)
}

pub(crate) fn page_command_script(command: &str) -> String {
    format!("window.__horosaMenuCommand&&window.__horosaMenuCommand('{command}')")
}

pub(crate) fn run_page_command(app: &AppHandle, command: &str) {
    let _ = open_main_window(app);
    if let Some(window) = app.get_webview_window(MAIN_WINDOW_LABEL) {
        let _ = window.eval(page_command_script(command));
    }
}

pub(crate) fn build_menu<R: Runtime>(app: &tauri::AppHandle<R>) -> tauri::Result<Menu<R>> {
    let preferences = MenuItem::with_id(
        app,
        MENU_OPEN_PREFERENCES,
        &shell_text("menu.preferences"),
        true,
        Some("CmdOrCtrl+,"),
    )?;
    let check_updates = MenuItem::with_id(
        app,
        MENU_CHECK_UPDATES,
        &shell_text("menu.check_updates"),
        true,
        Some("CmdOrCtrl+U"),
    )?;
    let reinstall_runtime = MenuItem::with_id(
        app,
        MENU_REINSTALL_RUNTIME,
        &shell_text("menu.reinstall_runtime"),
        true,
        None::<&str>,
    )?;
    let restart_services = MenuItem::with_id(
        app,
        MENU_RESTART_SERVICES,
        &shell_text("menu.restart_services"),
        true,
        None::<&str>,
    )?;
    // Translocation 自助搬迁:zip 通道用户从「下载」直接运行时,自更新链路
    // 找不到真实 App 路径——菜单一键拷入「应用程序」并重开(菜单事件=主线程,弹确认框安全)。
    let relocate_app = MenuItem::with_id(
        app,
        MENU_RELOCATE_APP,
        &shell_text("menu.relocate_app"),
        true,
        None::<&str>,
    )?;
    let show_main_window = MenuItem::with_id(
        app,
        MENU_SHOW_MAIN_WINDOW,
        &shell_text("menu.show_main_window"),
        true,
        Some("CmdOrCtrl+1"),
    )?;
    let show_diagnostics = MenuItem::with_id(
        app,
        MENU_SHOW_DIAGNOSTICS,
        &shell_text("menu.show_diagnostics"),
        true,
        Some("CmdOrCtrl+2"),
    )?;
    let open_logs = MenuItem::with_id(
        app,
        MENU_OPEN_LOGS,
        &shell_text("menu.open_logs"),
        true,
        None::<&str>,
    )?;
    let open_data = MenuItem::with_id(
        app,
        MENU_OPEN_DATA,
        &shell_text("menu.open_data"),
        true,
        None::<&str>,
    )?;
    let open_runtime = MenuItem::with_id(
        app,
        MENU_OPEN_RUNTIME,
        &shell_text("menu.open_runtime"),
        true,
        None::<&str>,
    )?;
    let reload_main = MenuItem::with_id(
        app,
        MENU_RELOAD_MAIN,
        &shell_text("menu.reload_main"),
        true,
        Some("CmdOrCtrl+R"),
    )?;
    let open_releases = MenuItem::with_id(
        app,
        MENU_OPEN_RELEASES,
        &shell_text("menu.open_releases"),
        true,
        None::<&str>,
    )?;
    let zoom_in = MenuItem::with_id(
        app,
        MENU_ZOOM_IN,
        &shell_text("menu.zoom_in"),
        true,
        Some("CmdOrCtrl+="),
    )?;
    let zoom_out = MenuItem::with_id(
        app,
        MENU_ZOOM_OUT,
        &shell_text("menu.zoom_out"),
        true,
        Some("CmdOrCtrl+-"),
    )?;
    let zoom_reset = MenuItem::with_id(
        app,
        MENU_ZOOM_RESET,
        &shell_text("menu.zoom_reset"),
        true,
        Some("CmdOrCtrl+0"),
    )?;

    let chart_new = page_command_item(app, "chart.new")?;
    let chart_list = page_command_item(app, "charts.list")?;
    let case_list = page_command_item(app, "cases.list")?;
    let chart_save = page_command_item(app, "chart.save")?;
    let palette = page_command_item(app, "palette.open")?;
    let nav_back = page_command_item(app, "nav.back")?;
    let nav_forward = page_command_item(app, "nav.forward")?;
    let ai_open = page_command_item(app, "ai.open")?;
    let manual = page_command_item(app, "help.page")?;
    let shortcuts = page_command_item(app, "help.shortcuts")?;

    let app_menu = Submenu::with_items(
        app,
        APP_NAME,
        true,
        &[
            &PredefinedMenuItem::about(app, Some(&shell_text("menu.about")), None)?,
            &PredefinedMenuItem::separator(app)?,
            &preferences,
            &PredefinedMenuItem::separator(app)?,
            &check_updates,
            &reinstall_runtime,
            &restart_services,
            &relocate_app,
            &PredefinedMenuItem::separator(app)?,
            &PredefinedMenuItem::services(app, Some(&shell_text("menu.services")))?,
            &PredefinedMenuItem::separator(app)?,
            &PredefinedMenuItem::hide(app, Some(&shell_text("menu.hide")))?,
            &PredefinedMenuItem::hide_others(app, Some(&shell_text("menu.hide_others")))?,
            &PredefinedMenuItem::show_all(app, Some(&shell_text("menu.show_all")))?,
            &PredefinedMenuItem::separator(app)?,
            &PredefinedMenuItem::quit(app, Some(&shell_text("menu.quit")))?,
        ],
    )?;

    let file_menu = Submenu::with_items(
        app,
        &shell_text("menu.file"),
        true,
        &[
            &chart_new,
            &chart_list,
            &case_list,
            &PredefinedMenuItem::separator(app)?,
            &chart_save,
            &PredefinedMenuItem::separator(app)?,
            &show_main_window,
            &show_diagnostics,
            &PredefinedMenuItem::separator(app)?,
            &open_runtime,
            &open_logs,
            &open_data,
            &PredefinedMenuItem::separator(app)?,
            &PredefinedMenuItem::close_window(app, Some(&shell_text("menu.close_window")))?,
        ],
    )?;

    let edit_menu = Submenu::with_items(
        app,
        &shell_text("menu.edit"),
        true,
        &[
            &PredefinedMenuItem::undo(app, Some(&shell_text("menu.undo")))?,
            &PredefinedMenuItem::redo(app, Some(&shell_text("menu.redo")))?,
            &PredefinedMenuItem::separator(app)?,
            &PredefinedMenuItem::cut(app, Some(&shell_text("menu.cut")))?,
            &PredefinedMenuItem::copy(app, Some(&shell_text("menu.copy")))?,
            &PredefinedMenuItem::paste(app, Some(&shell_text("menu.paste")))?,
            &PredefinedMenuItem::select_all(app, Some(&shell_text("menu.select_all")))?,
        ],
    )?;

    let view_menu = Submenu::with_items(
        app,
        &shell_text("menu.view"),
        true,
        &[
            &palette,
            &nav_back,
            &nav_forward,
            &ai_open,
            &PredefinedMenuItem::separator(app)?,
            &reload_main,
            &PredefinedMenuItem::separator(app)?,
            &zoom_in,
            &zoom_out,
            &zoom_reset,
            &PredefinedMenuItem::separator(app)?,
            &PredefinedMenuItem::fullscreen(app, Some(&shell_text("menu.fullscreen")))?,
            &PredefinedMenuItem::maximize(app, Some(&shell_text("menu.zoom_window")))?,
        ],
    )?;

    let window_menu = Submenu::with_items(
        app,
        &shell_text("menu.window"),
        true,
        &[
            &PredefinedMenuItem::minimize(app, Some(&shell_text("menu.minimize")))?,
            &PredefinedMenuItem::maximize(app, Some(&shell_text("menu.maximize")))?,
            &PredefinedMenuItem::separator(app)?,
            &PredefinedMenuItem::close_window(app, Some(&shell_text("menu.close_window")))?,
        ],
    )?;

    let help_menu = Submenu::with_items(
        app,
        &shell_text("menu.help"),
        true,
        &[
            &manual,
            &shortcuts,
            &PredefinedMenuItem::separator(app)?,
            &open_releases,
        ],
    )?;

    Menu::with_items(
        app,
        &[
            &app_menu,
            &file_menu,
            &edit_menu,
            &view_menu,
            &window_menu,
            &help_menu,
        ],
    )
}

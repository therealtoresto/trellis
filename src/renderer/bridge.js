// The window's door to the Rust side: every call returns the value or throws the database's own message.
(() => {
  const T = window.__TAURI__;
  if (!T || window.trellis) return;
  const { invoke } = T.core;
  const call = (cmd, args) => invoke(cmd, args).catch(e => { throw new Error(typeof e === 'string' ? e : e && e.message ? e.message : String(e)); });
  const win = T.window.getCurrentWindow();
  const webview = T.webviewWindow.getCurrentWebviewWindow();

  window.trellis = {
    // Every list of connections reads by name, numbers in order: Smartico 2, Smartico 3 … Smartico 10.
    connections: () => call('conns_list').then(list => list.sort((a, b) => String(a.name || '').localeCompare(String(b.name || ''), undefined, { numeric: true, sensitivity: 'base' }))),
    saveConnection: form => call('conns_save', { form }),
    deleteConnection: id => call('conns_delete', { id }),
    testConnection: form => call('conns_test', { form }),
    connect: id => call('db_connect', { id }),
    disconnect: () => call('db_disconnect'),
    objects: () => call('db_objects'),
    setSchema: schema => call('db_set_schema', { schema }),
    allColumns: () => call('db_all_columns'),
    structure: target => call('db_structure', { target }),
    functionDef: target => call('db_function', { target }),
    page: (target, opts) => call('db_page', { target, opts }),
    query: sql => call('db_query', { sql }),
    cancelQuery: () => call('db_cancel'),
    preview: changes => call('db_preview', { changes }),
    apply: changes => call('db_apply', { changes }),
    resetDemo: () => call('demo_reset'),
    openFile: () => call('dialog_open_sqlite'),
    pickKey: () => call('dialog_pick_key'),
    newFile: () => call('dialog_new_sqlite'),
    openSql: () => call('file_open_sql'),
    readSql: path => call('file_read_sql', { path }),
    saveSql: ({ file, text, name, saveAs }) => call('file_save_sql', { file: file || null, text, name: name || null, saveAs: !!saveAs }),
    reveal: path => call('file_reveal', { path }),
    exportPath: (name, ext) => call('file_export_path', { name, ext }),
    writeExport: (path, text, append) => call('file_write_export', { path, text, append: !!append }),
    newWindow: connectId => call('window_new', { connectId: connectId || null }),
    copy: text => call('clipboard_write', { text }),
    info: () => call('app_info'),
    onMenu: fn => webview.listen('menu', e => fn(e.payload)),
    // Says whether the window is full screen now and after every resize (entering or leaving full screen is one).
    onFullscreen: fn => { const check = () => win.isFullscreen().then(fn, () => {}); check(); return win.onResized(check); },
    onSqlLog: fn => webview.listen('sql-log', e => fn(e.payload)),
    onReconnected: fn => webview.listen('reconnected', () => fn()),
    // `check` says whether to hold the close; held closes come back through `ask`.
    onCloseRequested: (check, ask) => win.onCloseRequested(e => { if (check()) { e.preventDefault(); ask(); } }),
    closeWindow: () => win.destroy(),
    connectOnOpen: () => window.__TRELLIS_CONNECT__ || null,
    selftestLog: text => call('selftest_log', { text }),
    selftestDone: () => call('selftest_done'),
    about: () => call('about_info'),
    updateCheck: () => call('update_check'),
    updateInstall: () => call('update_install'),
    onUpdateProgress: fn => webview.listen('update', e => fn(e.payload)),
    placeLights: () => call('place_lights').catch(() => {}),
    openConnectionWindow: id => call('open_connection_window', { id }),
    showWelcome: () => call('show_welcome'),
    debugWindows: () => call('debug_windows'),
    debugLights: () => call('debug_traffic_lights'),
    selftestResize: (width, height) => call('selftest_resize', { width, height }),
    selftestOnly: async () => (await call('app_info')).selftestOnly,
  };
})();

window.DefineScript('监视元数据变化', { author: 'T.P Wang' });

// Callback
function on_metadb_changed(handle_list) {
    let count = handle_list.Count;
    // show how many files have been changed
    fb.ShowPopupMessage(count + ' 个文件的元数据已变更。');
}

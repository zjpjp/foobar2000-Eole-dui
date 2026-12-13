'use strict';

// Worker sample 1: Basic Messaging
// Demonstrates: Worker lifecycle, structured-clone messages, message/error handlers and shutdown.
// Why a Worker: this is the smallest complete pattern used by the larger samples.

const workerSource = String.raw`
'use strict';

onmessage = function (event) {
    const values = event.data.values;
    const doubled = values.map(value => value * 2);

    postMessage({
        input: values,
        output: doubled,
        workerName: self.name
    });

    // The current message task is allowed to finish, then this Worker exits.
    close();
};

onmessageerror = function (event) {
    console.log('Worker 无法重建传入的消息。');
    console.log('方向：' + event.direction);
    console.log('原因：' + (event.errorMessage || '（无诊断信息）'));
};
`;

const worker = new Worker(workerSource, 'basic-messaging');

worker.onmessage = function (event) {
    console.log(JSON.stringify(event.data));
};

worker.onmessageerror = function (event) {
    console.log('面板无法重建 Worker 消息。');
    console.log(`方向：${event.direction}`);
    console.log(`原因：${event.errorMessage || '（无诊断信息）'}`);
};

worker.onerror = function (event) {
    console.log(`Worker 错误：${event.message}`);
};

worker.postMessage({ values: [1, 2, 3, 4] });

function on_script_unload() {
    // Explicit termination is optional on panel unload: JSplitter automatically
    // terminates Workers still owned by the panel. Calling terminate() here is also
    // safe, including after this sample Worker has already called close().
    worker.terminate();
}

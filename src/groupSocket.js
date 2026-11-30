// OPENS A WEBSOCKET AND SUBSCRIBES TO THE GROUP, ONMESSAGE GETS EVERY UPDATE THE SERVER PUSHES
export function connectToGroup(code, onMessage) {
    // WSS ON THE LIVE SITE SINCE ITS HTTPS, WS WHEN RUNNING LOCALLY
    const protocol = window.location.protocol === 'http:' ? 'ws' : 'wss';
    const socket = new WebSocket(`${protocol}://${window.location.host}/ws`);

    socket.onopen = () => {
        socket.send(JSON.stringify({ type: 'subscribe', code: code }));
    };

    socket.onmessage = (event) => {
        onMessage(JSON.parse(event.data));
    };

    return socket;
}

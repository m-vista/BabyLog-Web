import { Request } from "zeromq";

const PORTS = {
  validation: 55001,
  csvToJson: 55003,
  predictor: 55007,
  percentile: 55008,
  jsonToCsv: 55009,
};

async function callService(name, data) {
  const socket = new Request({
    sendTimeout: 5000,
    receiveTimeout: 5000,
    linger: 0,
  });

  socket.connect(`tcp://127.0.0.1:${PORTS[name]}`);

  try {
    console.log(`Sending to ${name}:`, data);

    await socket.send(JSON.stringify(data));

    const [message] = await socket.receive();
    const response = JSON.parse(message.toString());

    console.log(`Received from ${name}:`, response);
    return response;
  } catch {
    throw new Error(`Check that the ${name} service is running.`);
  } finally {
    socket.close();
  }
}

export { callService };
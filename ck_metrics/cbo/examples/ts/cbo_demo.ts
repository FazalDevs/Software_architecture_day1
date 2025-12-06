// examples/ts/cbo_demo.ts
export {};
// Run: npx ts-node examples/ts/cbo_demo.ts

const couplingMap = new Map<string, Set<string>>();

function registerDependency(owner: string, dep: string) {
  if (!couplingMap.has(owner)) couplingMap.set(owner, new Set());
  couplingMap.get(owner)!.add(dep);
}

// -------- Supporting classes --------
class Logger { 
  log(msg: string) { console.log(`[LOG] ${msg}`); } 
}

class NetworkClient { 
  post(url: string, payload: any) { console.log(`POST ${url}`, payload); } 
}

class DeviceRepo { 
  getDevices() { return ['lamp1', 'fan1']; } 
}

class PaymentGateway { 
  charge(amount: number) { console.log(`Charged $${amount}`); } 
}

// -------- BAD CONTROLLER (High CBO) --------
class BadController {
  performScene(sceneName: string) {
    const logger = new Logger(); registerDependency(this.constructor.name, 'Logger');
    const net = new NetworkClient(); registerDependency(this.constructor.name, 'NetworkClient');
    const repo = new DeviceRepo(); registerDependency(this.constructor.name, 'DeviceRepo');
    const pay = new PaymentGateway(); registerDependency(this.constructor.name, 'PaymentGateway');

    logger.log(`Applying scene ${sceneName}`);
    const devices = repo.getDevices();
    net.post('/apply', { scene: sceneName, devices });
    pay.charge(0.99);
  }
}

// -------- GOOD CONTROLLER (Low CBO) --------
class DeviceManager {
  constructor(private repo = new DeviceRepo(), private net = new NetworkClient()) {
    registerDependency(this.constructor.name, 'DeviceRepo');
    registerDependency(this.constructor.name, 'NetworkClient');
  }

  applyScene(scene: string) {
    const devices = this.repo.getDevices();
    this.net.post('/apply', { scene, devices });
    return devices;
  }
}

class Notifier {
  constructor(private logger = new Logger()) { 
    registerDependency(this.constructor.name, 'Logger'); 
  }

  notify(msg: string) { 
    this.logger.log(msg); 
  }
}

// Only depends on TWO classes → Low CBO
class GoodController {
  constructor(private manager = new DeviceManager(), private notifier = new Notifier()) {
    registerDependency(this.constructor.name, 'DeviceManager');
    registerDependency(this.constructor.name, 'Notifier');
  }

  runScene(scene: string) {
    this.notifier.notify(`Applying scene ${scene}`);
    const devices = this.manager.applyScene(scene);
    this.notifier.notify(`Applied to ${devices.length} devices`);
  }
}

//

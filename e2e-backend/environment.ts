/**
 * Where the backend is and who prepares its data, from the environment. Everything these flows create stays in the
 * database, so they accept only a backend on this computer.
 */
export function readEnvironment() {
  return {
    apiUrl: addressOnThisComputer("PHSMS_API_URL"),
    admin: {
      username: required("PHSMS_ADMIN_USERNAME"),
      password: required("PHSMS_ADMIN_PASSWORD"),
    },
  };
}

function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Set ${name}. The README lists what these flows need.`);
  }
  return value;
}

function addressOnThisComputer(name: string): string {
  const address = required(name);
  const url = URL.parse(address);
  if (url?.hostname !== "localhost" && url?.hostname !== "127.0.0.1") {
    throw new Error(
      `${name} is ${address}. These flows create data, so they run only against localhost or 127.0.0.1, for example http://localhost:8080.`,
    );
  }
  return address;
}

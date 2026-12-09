import "server-only";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { authAdmin, encrypt, HttpError, sb } from "./server";

// Buzones de Mox: crear cuentas y mantener la contraseña del correo igual a la del CRM.
const run = promisify(execFile);
const MOX = process.env.MOX_BIN || "/home/mox/mox";
const DOMAIN = "lynkco.bo";

// En Mox cada cuenta se llama como la parte local de su dirección (htaylor@lynkco.bo → htaylor).
const cuentaDe = (address: string) => {
  const m = address.toLowerCase().match(/^([a-z0-9._-]+)@lynkco\.bo$/);
  if (!m) throw new HttpError(400, "Dirección inválida");
  return m[1];
};

function moxPassword(account: string, pass: string) {
  return new Promise<void>((ok, ko) => {
    const child = execFile(/*turbopackIgnore: true*/ MOX, ["setaccountpassword", account], { cwd: "/home/mox", timeout: 15000 });
    child.stdin?.end(`${pass}\n${pass}\n`);
    child.on("error", ko);
    child.on("exit", (c) => (c === 0 ? ok() : ko(new Error("setaccountpassword " + c))));
  });
}

export async function createMailbox(localpart: string, nombre: string, pass: string) {
  const address = `${localpart}@${DOMAIN}`;
  await run(/*turbopackIgnore: true*/ MOX, ["config", "account", "add", localpart, address], { cwd: "/home/mox", timeout: 15000 });
  await moxPassword(localpart, pass);
  await sb("buzones", { method: "POST", prefer: "resolution=merge-duplicates", body: JSON.stringify({ direccion: address, nombre, clave_cifrada: encrypt(pass) }) });
  return address;
}

// Cambia la contraseña de una persona en el CRM y, si tiene buzón propio, también la del correo.
export async function setPassword(userId: string, correo: string, pass: string) {
  if (pass.length < 8) throw new HttpError(400, "La contraseña debe tener al menos 8 caracteres");
  if (pass.length > 128 || /[\r\n]/.test(pass)) throw new HttpError(400, "Contraseña no válida");
  const address = correo.toLowerCase();
  const [buzon] = await sb<{ direccion: string }[]>(`buzones?select=direccion&direccion=eq.${encodeURIComponent(address)}`);
  if (buzon) {
    try {
      await moxPassword(cuentaDe(address), pass);
    } catch {
      throw new HttpError(502, "No se pudo cambiar la contraseña del correo. Intenta de nuevo.");
    }
    await sb(`buzones?direccion=eq.${encodeURIComponent(address)}`, { method: "PATCH", body: JSON.stringify({ clave_cifrada: encrypt(pass) }) });
  }
  await authAdmin(`users/${userId}`, { method: "PUT", body: JSON.stringify({ password: pass }) });
  return { correo: !!buzon };
}

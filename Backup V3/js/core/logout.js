import { Session } from "./core.js";

document.getElementById("logout-top")?.addEventListener("click", () => {
  Session.logout();
});

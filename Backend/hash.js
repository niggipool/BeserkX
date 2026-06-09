import bcrypt from "bcryptjs";

const hash = await bcrypt.hash("newpassword", 10);
console.log(hash);

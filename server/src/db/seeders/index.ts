import { db } from "../database";
import { rolePermissionSeeder } from "./rolePermissionSeeder";
import { userSeeder } from "./userSeeder";

const runSeeder = async () => {
  try {
    const roleIds = await rolePermissionSeeder();
    await userSeeder(roleIds);
  } finally {
    await db.destroy();
    console.log("DB connection closed");
  }
};

runSeeder();

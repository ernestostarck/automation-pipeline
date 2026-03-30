import bcrypt from "bcryptjs";
import { pool } from "./src/db/pool.js";

async function createUser() {
  try {
    const fullName = "Ernesto Starck";
    const email = "ernesto@ti-eso.com";
    const password = "ernestoTi-ESO97";
    const company = "TI-ESO";
    const companyNormalized = company.trim().toLowerCase();

    console.log("Creando usuario...");
    console.log(`Nombre: ${fullName}`);
    console.log(`Email: ${email}`);
    console.log(`Empresa: ${company} (normalizada: ${companyNormalized})`);

    const passwordHash = await bcrypt.hash(password, 10);
    console.log("Contraseña hasheada correctamente");

    // Crear oauth_user
    const oauthResult = await pool.query(
      `INSERT INTO oauth_users (provider, provider_user_id, display_name, email)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (provider, provider_user_id)
       DO UPDATE SET display_name = EXCLUDED.display_name
       RETURNING id, provider, provider_user_id, display_name, email`,
      ["local-dev", email, fullName, email]
    );

    const oauthUserId = oauthResult.rows[0].id;
    console.log(`OAuth user creado: ID ${oauthUserId}`);

    // Crear local_user
    await pool.query(
      `INSERT INTO local_users (oauth_user_id, username, full_name, email, company, company_normalized, password_hash)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       ON CONFLICT (email)
       DO UPDATE SET
         password_hash = EXCLUDED.password_hash,
         full_name = EXCLUDED.full_name,
         company = EXCLUDED.company,
         company_normalized = EXCLUDED.company_normalized`,
      [oauthUserId, email.split("@")[0], fullName, email, company, companyNormalized, passwordHash]
    );

    console.log("✅ Usuario creado exitosamente");
    console.log(`Correo: ${email}`);
    console.log(`Contraseña: ${password}`);
    console.log(`Empresa: ${company}`);

    process.exit(0);
  } catch (error) {
    console.error("Error:", error.message);
    process.exit(1);
  }
}

createUser();

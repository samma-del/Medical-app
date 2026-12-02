
const path = require('path');
const fs = require('fs');

require('dotenv').config({
  path: path.join(__dirname, '../.env'),
});

const pool = require('../config/db');

const ts = require('typescript');

// READ DOCTORS FROM TYPESCRIPT FILE

function readDoctors() {

  const filePath = path.join(
    __dirname,
    '../../src/data/doctors.ts'
  );

  const source = fs.readFileSync(
    filePath,
    'utf8'
  );

  const sourceFile = ts.createSourceFile(
    filePath,
    source,
    ts.ScriptTarget.Latest,
    true
  );

  function readValue(node) {

    if (
      ts.isStringLiteral(node) ||
      ts.isNoSubstitutionTemplateLiteral(node)
    ) {
      return node.text;
    }

    if (ts.isNumericLiteral(node)) {
      return Number(node.text);
    }

    if (node.kind === ts.SyntaxKind.NullKeyword) {
      return null;
    }

    if (ts.isArrayLiteralExpression(node)) {
      return node.elements.map(readValue);
    }

    if (ts.isObjectLiteralExpression(node)) {

      const result = {};

      for (const property of node.properties) {

        if (!ts.isPropertyAssignment(property)) {
          throw new Error('Unsupported property');
        }

        result[property.name.getText(sourceFile)] =
          readValue(property.initializer);

      }

      return result;
    }

    throw new Error('Unsupported data format');
  }

  for (const statement of sourceFile.statements) {

    if (!ts.isVariableStatement(statement)) {
      continue;
    }

    for (
      const declaration
      of statement.declarationList.declarations
    ) {

      if (
        declaration.name.getText(sourceFile) === 'doctors'
        && declaration.initializer
      ) {

        return readValue(
          declaration.initializer
        );

      }

    }

  }

  throw new Error('Doctors list not found');
}

// TRANSLATIONS

function translateSpecialty(specialty) {

  const translations = {

    'Дерматолог': {
      kk: 'Дерматолог',
      ru: 'Дерматолог',
      en: 'Dermatologist',
    },

    'Дерматолог, трихолог': {
      kk: 'Дерматолог, трихолог',
      ru: 'Дерматолог, трихолог',
      en: 'Dermatologist, Trichologist',
    },

    'Дерматокосметолог': {
      kk: 'Дерматокосметолог',
      ru: 'Дерматокосметолог',
      en: 'Cosmetic Dermatologist',
    },

    'Трихолог': {
      kk: 'Трихолог',
      ru: 'Трихолог',
      en: 'Trichologist',
    },

    'Косметолог': {
      kk: 'Косметолог',
      ru: 'Косметолог',
      en: 'Cosmetologist',
    },

  };

  return translations[specialty] || {
    kk: specialty,
    ru: specialty,
    en: specialty,
  };
}

// IMPORT

async function importDoctors() {

  const doctors = readDoctors();

  const client = await pool.connect();

  try {

    await client.query('BEGIN');

    // HIDE DEMO DOCTORS

    await client.query(`
      UPDATE doctors
      SET is_active = FALSE
      WHERE full_name LIKE 'Demo Doctor %'
    `);

    for (const doctor of doctors) {

      // FIND CLINIC

      let clinicResult = await client.query(

        `SELECT id
         FROM clinics
         WHERE name = $1
         AND city = $2
         AND address IS NOT DISTINCT FROM $3
         ORDER BY id
         LIMIT 1`,

        [
          doctor.clinic,
          doctor.city,
          doctor.address,
        ]

      );

      // CREATE CLINIC

      if (!clinicResult.rows.length) {

        clinicResult = await client.query(

          `INSERT INTO clinics (
            name,
            city,
            address
          )
          VALUES ($1, $2, $3)
          RETURNING id`,

          [
            doctor.clinic,
            doctor.city,
            doctor.address,
          ]

        );

      }

      const clinicId =
        clinicResult.rows[0].id;

      // SPECIALTY

      const specialty =
        translateSpecialty(doctor.specialty);

      let specialtyResult = await client.query(

        `SELECT id
         FROM specialties
         WHERE name_ru = $1
         ORDER BY id
         LIMIT 1`,

        [specialty.ru]

      );

      if (!specialtyResult.rows.length) {

        specialtyResult = await client.query(

          `INSERT INTO specialties (
            name_kk,
            name_ru,
            name_en
          )
          VALUES ($1, $2, $3)
          RETURNING id`,

          [
            specialty.kk,
            specialty.ru,
            specialty.en,
          ]

        );

      }

      const specialtyId =
        specialtyResult.rows[0].id;

      // CHECK EXISTING DOCTOR

      const existingDoctor = await client.query(

        `SELECT id
         FROM doctors
         WHERE full_name = $1
         AND clinic_id = $2
         ORDER BY id
         LIMIT 1`,

        [
          doctor.name,
          clinicId,
        ]

      );

      const values = [

        clinicId,

        specialtyId,

        doctor.name,

        doctor.gender,

        doctor.experience,

        doctor.rating,

        doctor.reviews,

        doctor.price,

        doctor.image,

      ];

      if (existingDoctor.rows.length) {

        await client.query(

          `UPDATE doctors
           SET
             clinic_id = $1,
             specialty_id = $2,
             full_name = $3,
             gender = $4,
             experience = $5,
             rating = $6,
             review_count = $7,
             price = $8,
             image_url = COALESCE($9::text, image_url),
             is_active = TRUE
           WHERE id = $10`,

          [
            ...values,
            existingDoctor.rows[0].id,
          ]

        );

      } else {

        await client.query(

          `INSERT INTO doctors (
            clinic_id,
            specialty_id,
            full_name,
            gender,
            experience,
            rating,
            review_count,
            price,
            image_url,
            is_active
          )
          VALUES (
            $1, $2, $3, $4, $5,
            $6, $7, $8, $9, TRUE
          )`,

          values

        );

      }

      console.log(
        'Imported:',
        doctor.name
      );

    }

    await client.query('COMMIT');

    console.log('-----------------------');

    console.log(
      `Imported doctors: ${doctors.length}`
    );

    console.log(
      'Database updated successfully'
    );

  } catch (error) {

    await client.query('ROLLBACK');

    throw error;

  } finally {

    client.release();

  }
}

importDoctors()
  .catch(error => {

    console.error(
      'Import failed:',
      error.message
    );

    process.exitCode = 1;

  })
  .finally(async () => {

    await pool.end();

  });

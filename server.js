//  225215605 TP Malinga
//DSW02A1: Graded Lab 6
//28/04/2026

const express = require('express');
const fs      = require('fs');
const path    = require('path');
const app  = express();
const PORT = 3000;

app.use(express.urlencoded({ extended: true }));

app.get('/', (req, res) => {
    const formPath = path.join(__dirname, 'protectaccess.html');
    fs.readFile(formPath, 'utf8', (err, htmlContent) => {
    if (err) {
      res.status(500).send('Could not load the form file.');
      return;
    }
    res.send(htmlContent);
  });
});

app.post('/protectaccess', (req, res) => {
    const name     = req.body.name     || '';
  const password = req.body.pw       || '';
  const idNumber = req.body.IDnumber || '';

  const nameIsEmpty      = name.trim() === '';
  const nameIsNumberOnly = /^\d+$/.test(name.trim());
  const nameValid        = !nameIsEmpty && !nameIsNumberOnly;

  const pwLongEnough  = password.length >= 10;
  const pwHasLetter   = /[a-zA-Z]/.test(password);
  const pwHasNumber   = /[0-9]/.test(password);
  const passwordValid = pwLongEnough && pwHasLetter && pwHasNumber;

  const idHasDots   = /\./.test(idNumber);
  const idHasColon  = /:/.test(idNumber);
  const idHasLetter = /[a-zA-Z]/.test(idNumber);
  const idHasSlash  = /\//.test(idNumber);

  const idStripped   = idNumber.replace(/[-\s]/g, '');
  const idIs12Digits = /^\d{12}$/.test(idStripped);
  const idValid = !idHasDots && !idHasColon && !idHasLetter && !idHasSlash && idIs12Digits;

  const allValid = nameValid && passwordValid && idValid;
  const maskedPassword = password.replace(/./g, '*');
  const cleanedID = idNumber.replace(/[-.\s]/g, '');

  const resultLine = allValid ? 'Successful' : 'Access Denied Invalid Data';
  const fileContent =
    `Result   : ${resultLine}\n` +
    `Name     : ${name}\n` +
    `Password : ${maskedPassword}\n` +
    `ID Number: ${cleanedID}\n` +
    `-------------------------------------------\n`;

    const txtPath = path.join(__dirname, 'accessresults.txt');
  fs.appendFile(txtPath, fileContent, 'utf8', (writeErr) => {
    if (writeErr) console.error('Could not write to accessresults.txt:', writeErr);
  });

  fs.readFile(txtPath, 'utf8', (readErr, txtContent) => {
    const savedResults = readErr ? 'Could not load accessresults.txt' : txtContent;

    const headingColor = allValid ? 'green' : 'red';
    const headingText  = allValid ? 'Successful.' : 'Access Denied! Invalid data.';

     const htmlResponse = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Access Result</title>
  <style>
    body      { font-family: Arial, sans-serif; max-width: 700px; margin: 40px auto; padding: 0 20px; }
    h1        { color: ${headingColor}; }
    p.details { font-size: 16px; }
    pre       { background: #f4f4f4; padding: 15px; border: 1px solid #ccc; white-space: pre-wrap; font-size: 13px; }
    a         { display: inline-block; margin-top: 20px; padding: 8px 16px;
                background: #1a3e6e; color: white; text-decoration: none; border-radius: 4px; }
    a:hover   { background: #2a5ea0; }
  </style>
</head>
<body>

<h1>${headingText}</h1>

  <p class="details">${name}, ${maskedPassword}, ${cleanedID}</p>

  <h3>Contents of accessresults.txt:</h3>
  <pre>${savedResults}</pre>

  <a href="/">&#8592; Back to Form</a>

</body>
</html>
    `;

    res.send(htmlResponse);
  });
});

app.listen(PORT, () => {
  console.log(`Server is running!`);
  console.log(`Open your browser and go to: http://localhost:${PORT}`);
});
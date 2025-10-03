// proses import dependency ke dalam file index.js
import express from 'express';
import cors from 'cors';
import multer from 'multer';
import fs from 'fs/promises';
import { GoogleGenAI } from '@google/genai';

import 'dotenv/config';

// mulai persiapkan project kita

// 1. inisialisasi express

const app = express();
const ai = new GoogleGenAI({});
const upload = multer();

const GEMINI_MODEL = "gemini-2.5-flash";

app.use(express.json());

// 2. inisialisasi middleware

app.use(cors());
//app.use(multer());
app.use(express.json());
app.use(express.static('public'));

// 3. inisialisasi endpoint
// [HTTP method: GET, POST, PUT, PATCH, DELETE]
// .get()    --> utamanya untuk mengambil data, atau search
// .post()   --> utamanya untuk menaruh (post) data baru ke dalam server
// .put()    --> utamanya untuk menimpa data yang sudah ada di dalam server
// .patch()  --> utamanya untuk "menambal" data yang sudah ada di dalam server
// .delete() --> utamanya untuk menghapus data yang ada di dalam server

// endpoint POST /chat
app.post(
  '/chat', // http://localhost:[PORT]/chat
  async (req, res) => {
    const { body } = req;
    const { conversation } = body;


    // guard clause -- satpam
    if (!conversation || !Array.isArray(conversation)) {
      res.status(400).json({
        message: "Percakapan harus valid ya!",
        data: null,
        success: false
      });
      return;
    }

    //satpam kedua nihh
const conversationIsValid = conversation.every((message) => {
// kondisi pertama -- message harus truthy
  if (!message) return false;
// kondisi kedua -- message harus object tapi bukan array
  if (typeof message !== 'object' || Array.isArray(message)) return false;
// kondisi ketiga -- message harus berisi role dan text

  const keys = Object.keys(message);
  const keyLengthIsValid = keys.length === 2;
  const keyContainsValidName = keys.every(key => ['role', 'text'].includes(key));

  if (!keyContainsValidName || !keyContainsValidName) return false;

// kondisi keempat
// -- role harus berupa 'user' | 'model'
// -- text harus berupa string

  const {role , text } = message;
  const roleIsValid = [ 'user', 'model'].includes(role);
  const textIsValid = typeof text == 'string';

  if (!roleIsValid || !textIsValid) return false;

// selebihnya...

  return true;

});


if (!conversationIsValid) {
    res.status(400).json({
        message: "Percakapan harus valid ya!",
        data: null,
        success: false
      });
      return;

}

const contents = conversation.map(({ role, text}) => ({
  role,
  parts: [{ text }]

}));

console.log(contents);


    // dagingnya (A5 wagyu nih)
    try {
      // 3rd party API -- Google AI
      const aiResponse = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents
      });

      res.status(200).json({
        success: true,
        data: aiResponse.text,
        message: "Berhasil ditanggapi oleh Google Gemini Flash!"
      });
    } catch (e) {
      console.log(e);
      res.status(500).json({
        success: false,
        data: null,
        message: e.message || "Ada masalah di server gan!"
      })
    }
  }
);

// entry point-nya
app.listen(3000, () => {
  console.log("I LOVE YOU 3000");
});

function extractText(resp) {
  try {
    const text =
      resp?.response?.candidates?.[0]?.content?.parts?.[0]?.text ??
      resp?.candidates?.[0]?.content?.parts?.[0]?.text ??
      resp?.response?.candidates?.[0]?.contents?.text;
  
      return text ?? JSON.stringify(resp, null, 2);
  } catch (err) {
    console.error ("Error extracting text:", err);
    return JSON.stringify(resp, null, 2);
  }
}


//2. Generate From Image || http://localhost:[PORT]/image
app.post ('/image', upload.single ('image'),
async (req, res) => {
  try {
    const { prompt } = req.body;
    const imageBase64 = req.file.buffer.toString ('base64');
    const resp = await ai.models.generateContent ({
      model: GEMINI_MODEL,
      contents: [
        { text: prompt },
        { inlineData: { mimeType: req.file.mimetype, data: imageBase64}}
      ]
    });
    res.json({result: extractText(resp) });
  } catch (err) {
    res.status(500).json ({ error: err.message });
  }
});


//3. Generate From Document || http://localhost:[PORT]/doc
app.post ('/doc', upload.single ('document'),
async (req, res) => {
  try {
    const { prompt } = req.body;
    const docBase64 = req.file.buffer.toString ('base64');
    const resp = await ai.models.generateContent ({
      model: GEMINI_MODEL,
      contents: [
        { text: prompt || "Please help to summarize this file, Gem" },
        { inlineData: { mimeType: req.file.mimetype, data: docBase64}}
      ]
    });
    res.json({result: extractText(resp) });
  } catch (err) {
    res.status(500).json ({ error: err.message });
  }
});

//4. Generate From Audio || http://localhost:[PORT]/audio
app.post ('/audio', upload.single ('audio'),
async (req, res) => {
  try {
    const { prompt } = req.body;
    const audioBase64 = req.file.buffer.toString ('base64');
    const resp = await ai.models.generateContent ({
      model: GEMINI_MODEL,
      contents: [
        { text: prompt || "Let's help to transkrip this audio file on Bahasa, Gem!" },
        { inlineData: { mimeType: req.file.mimetype, data: audioBase64}}
      ]
    });
    res.json({result: extractText(resp) });
  } catch (err) {
    res.status(500).json ({ error: err.message });
  }
});
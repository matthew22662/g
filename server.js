import express from "express";
import path from "path";
import { fileURLToPath } from "url";

const app = express();
const port = process.env.PORT || 3000;
const __dirname = path.dirname(fileURLToPath(import.meta.url));

app.use(express.json({limit:"100kb"}));
app.use(express.static(path.join(__dirname,"public")));

app.post("/api/voice", async (req,res)=>{
  try{
    const apiKey=process.env.ELEVENLABS_API_KEY;
    const {text,helper="glowy"}=req.body||{};
    if(!apiKey)return res.status(503).send("ELEVENLABS_API_KEY is not configured");
    if(typeof text!=="string"||!text.trim()||text.length>500)return res.status(400).send("Invalid text");
    const voiceId=helper==="glowy"
      ? (process.env.ELEVENLABS_VOICE_GLOWY||process.env.ELEVENLABS_VOICE_ID)
      : (process.env.ELEVENLABS_VOICE_API||process.env.ELEVENLABS_VOICE_ID);
    if(!voiceId)return res.status(503).send("Voice ID is not configured");
    const response=await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voiceId)}`,{
      method:"POST",
      headers:{"xi-api-key":apiKey,"Content-Type":"application/json","Accept":"audio/mpeg"},
      body:JSON.stringify({
        text:text.trim(),
        model_id:process.env.ELEVENLABS_MODEL_ID||"eleven_flash_v2_5",
        voice_settings:{stability:.48,similarity_boost:.76,style:.22,use_speaker_boost:true,speed:.96}
      })
    });
    if(!response.ok)return res.status(502).send(await response.text());
    res.type("audio/mpeg").send(Buffer.from(await response.arrayBuffer()));
  }catch(e){console.error(e);res.status(500).send("Voice error")}
});

app.get("*",(_req,res)=>res.sendFile(path.join(__dirname,"public","index.html")));
app.listen(port,"0.0.0.0",()=>console.log(`GlowUp AI on ${port}`));

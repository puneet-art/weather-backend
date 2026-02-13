import { Controller, Get, Header } from '@nestjs/common';
import { AppService } from './app.service';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  @Header('Content-Type', 'text/html; charset=utf-8')
  getRoot(): string {
    return [
      '<!doctype html>',
      '<html lang="en"><head><meta charset="utf-8"/>',
      '<meta name="viewport" content="width=device-width, initial-scale=1"/>',
      '<title>Weather App</title>',
      '<style>',
      'body{font-family:Arial,sans-serif;background:#f5f5f5;margin:0;padding:20px}',
      '.container{max-width:800px;margin:0 auto}',
      '.title{font-size:28px;font-weight:bold;color:#333;text-align:center;margin-bottom:20px}',
      '.stack{display:flex;flex-direction:column;gap:12px;margin-bottom:20px}',
      'input{height:50px;border:2px solid #f0a040;border-radius:10px;padding:0 15px;font-size:16px;background:#fff}',
      'button{height:50px;border:none;border-radius:10px;background:#007AFF;color:#fff;font-weight:600;font-size:16px;cursor:pointer}',
      '.card{background:#fff;border-radius:12px;padding:20px;box-shadow:0 2px 6px rgba(0,0,0,0.08);margin-bottom:16px;text-align:center}',
      '.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:12px}',
      '.muted{color:#666}',
      '</style></head><body>',
      '<div class="container">',
      '<div class="title">☁️ Weather App</div>',
      '<div class="stack">',
      '<input id="city" placeholder="Enter city name"/>',
      '<button id="btn">Get Weather</button>',
      '</div>',
      '<div id="status" class="muted"></div>',
      '<div id="current"></div>',
      '<div id="forecast" class="grid"></div>',
      '</div>',
      '<script>',
      'const API_URL = "http://localhost:3000";',
      'const cityEl=document.getElementById("city");',
      'const btn=document.getElementById("btn");',
      'const statusEl=document.getElementById("status");',
      'const currentEl=document.getElementById("current");',
      'const forecastEl=document.getElementById("forecast");',
      'async function getJSON(u){const r=await fetch(u);if(!r.ok)throw new Error("fail");return r.json()}',
      'async function run(){const city=(cityEl.value||"").trim();if(!city){statusEl.textContent="Please enter a city";return}',
      'statusEl.textContent="Loading...";currentEl.innerHTML="";forecastEl.innerHTML="";',
      'try{const [cur,fc]=await Promise.all([',
      'getJSON(API_URL+"/weather/current?city="+encodeURIComponent(city)),',
      'getJSON(API_URL+"/weather/forecast?city="+encodeURIComponent(city))',
      ']);',
      'currentEl.innerHTML=`<div class="card"><div style="text-transform:lowercase;font-weight:600;color:#333;font-size:22px">${(cur.city||"")}</div><div style="color:#007AFF;font-size:44px;font-weight:bold">${Math.round(cur.temperature)}°C</div><div class="muted" style="text-transform:capitalize">${cur.description||""}</div><div class="muted">Humidity: ${cur.humidity}% | Wind: ${cur.windSpeed} m/s</div></div>`;',
      'fc.forecast.forEach(i=>{const d=document.createElement("div");d.className="card";d.innerHTML=`<div style="font-weight:600;color:#333">${new Date(i.date).toLocaleDateString()}</div><div style="color:#007AFF;font-weight:bold">${Math.round(i.temperature)}°C</div><div class="muted" style="text-transform:capitalize">${i.description||""}</div>`;forecastEl.appendChild(d)});',
      'statusEl.textContent="Done"}catch(e){statusEl.textContent="Failed to load data"}}',
      'btn.addEventListener("click",run);',
      'cityEl.addEventListener("keydown",e=>{if(e.key==="Enter")run()});',
      '</script>',
      '</body></html>',
    ].join('');
  }
}

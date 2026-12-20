// GSTIN Checker — local format validation. No network calls.
// AI-built by Muse Studio (disclosed). Screening only, not tax advice.
"use strict";
var CHARSET = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";
var STATES = {"01":"Jammu and Kashmir","02":"Himachal Pradesh","03":"Punjab","04":"Chandigarh","05":"Uttarakhand","06":"Haryana","07":"Delhi","08":"Rajasthan","09":"Uttar Pradesh","10":"Bihar","11":"Sikkim","12":"Arunachal Pradesh","13":"Nagaland","14":"Manipur","15":"Mizoram","16":"Tripura","17":"Meghalaya","18":"Assam","19":"West Bengal","20":"Jharkhand","21":"Odisha","22":"Chhattisgarh","23":"Madhya Pradesh","24":"Gujarat","25":"Daman and Diu","26":"Dadra and Nagar Haveli and Daman and Diu","27":"Maharashtra","28":"Andhra Pradesh (old)","29":"Karnataka","30":"Goa","31":"Lakshadweep","32":"Kerala","33":"Tamil Nadu","34":"Puducherry","35":"Andaman and Nicobar Islands","36":"Telangana","37":"Andhra Pradesh","38":"Ladakh","97":"Other Territory","99":"Centre Jurisdiction"};
var HOLDERS = {P:"Individual",C:"Company",H:"Hindu Undivided Family",F:"Firm",A:"Association of Persons",T:"Trust",B:"Body of Individuals",L:"Local Authority",J:"Artificial Juridical Person",G:"Government"};

function checksum(first14) {
  var factor = 1, sum = 0;
  for (var i = 0; i < first14.length; i++) {
    var code = CHARSET.indexOf(first14[i]);
    if (code < 0) return null;
    var add = factor * code;
    factor = factor === 2 ? 1 : 2;
    sum += Math.floor(add / 36) + (add % 36);
  }
  return CHARSET[(36 - (sum % 36)) % 36];
}

function checkGstin(v) {
  var g = String(v || "").trim().toUpperCase().replace(/[\s-]/g, "");
  if (g.length !== 15) return "Invalid: GSTIN must be 15 characters.";
  if (!/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(g)) return "Invalid: format must be state + PAN + entity + Z + checksum.";
  if (!STATES[g.slice(0, 2)]) return "Invalid: unknown state code " + g.slice(0, 2) + ".";
  var exp = checksum(g.slice(0, 14));
  if (exp !== g[14]) return "Invalid: checksum mismatch (expected " + exp + ").";
  return "Valid format.\nState: " + STATES[g.slice(0, 2)] + "\nPAN: " + g.slice(2, 12) + " (" + (HOLDERS[g[5]] || "unknown holder") + ")\nRegistry status still needs an official lookup.";
}
function checkPan(v) {
  var p = String(v || "").trim().toUpperCase();
  if (!/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(p)) return "Invalid: PAN must match AAAAA9999A.";
  if (!HOLDERS[p[3]]) return "Invalid: 4th character is not a recognised holder-type code.";
  return "Valid format.\nHolder type: " + HOLDERS[p[3]] + "\nExistence/active status needs an official lookup.";
}
function checkIfsc(v) {
  var s = String(v || "").trim().toUpperCase();
  if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(s)) return "Invalid: IFSC must match AAAA0XXXXXX.";
  return "Valid format.\nBank code: " + s.slice(0, 4) + "\nBranch code: " + s.slice(5) + "\nBranch existence needs the RBI directory.";
}

document.getElementById("check").addEventListener("click", function () {
  var type = document.getElementById("type").value;
  var value = document.getElementById("value").value;
  var out = type === "pan" ? checkPan(value) : type === "ifsc" ? checkIfsc(value) : checkGstin(value);
  document.getElementById("result").textContent = out;
});

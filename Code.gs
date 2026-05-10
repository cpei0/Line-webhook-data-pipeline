function doPost(e) {
  const ss = SpreadsheetApp.openById("1pLLMFF0JfBDXG_ac0VhVKbsiHhjYgZN8MtpCqJQDnwg");
  const sheet = ss.getSheetByName("mart");
  const rawSheet = ss.getSheetByName("raw");
  const stagingSheet = ss.getSheetByName("staging");
  const errorSheet = ss.getSheetByName("error");

  let text = "";

  try {
    const data = JSON.parse(e.postData.contents);
    const event = data.events?.[0];

    if (!event || event.type !== "message") {
      return ok();
    }

    text = event.message?.text || "";
    
    if (!text) return ok();

    // raw
    rawSheet.appendRow([text]);

    // parse
    let parsed = {};

    try {
      parsed = parseMessage(text) || {};
    } catch (e) {
      parsed = {};
    }

    // staging（原始解析）
    if (stagingSheet) {
      stagingSheet.appendRow([
        parsed.company || "",
        parsed.stage || "",
        parsed.date || "",
        parsed.link || ""
      ]);
    }
    // mart（正規化）
    const displayDate = normalizeJPDate(parsed.date);
    const cleanCompany = parsed.company ? cleanCompanyName(parsed.company) : "";
    const cleanStage = parsed.stage ? normalizeStage(parsed.stage) : "";
    const status = displayDate ? getStatus(displayDate) : "";

    if (sheet) {
      sheet.appendRow([
        displayDate,
        cleanCompany,
        cleanStage,
        status,
        parsed.link || "",
      ]);
    }

    return ok();

  } catch (err) {

    errorSheet.appendRow([
      new Date(),
      err.message,
      err.stack,
      text
    ]);

    return ContentService.createTextOutput("ERROR");
  }
}

function ok() {
  return ContentService.createTextOutput("OK");
}

function parseMessage(text) {
  const clean = text.replace(/\r?\n/g, " ");

  const companyMatch = clean.match(/^\s*([^\s]+?)さま/);
  const company = companyMatch ? companyMatch[1].trim() : "";

  const dateMatch = clean.match(/\d{1,2}\/\d{1,2}(?:\([月火水木金土日]\))?\s*\d{1,2}:\d{2}/);
  const date = dateMatch ? dateMatch[0] : "";

  const linkMatch = clean.match(/https:\/\/[^\s]+/);
  const link = linkMatch ? linkMatch[0] : "";

  const stageMatch = clean.match(/1次面接|2次面接|最終面接|面接/);
  const stage = stageMatch ? stageMatch[0] : "";

  return { company, date, link, stage };
}

//date
function normalizeJPDate(dateStr) {
  if (!dateStr) return "";

  // 有時間
  let match = dateStr.match(/(\d{1,2})\/(\d{1,2}).*?(\d{1,2}):(\d{2})/);

  const year = new Date().getFullYear();

  if (match) {
    let [, m, d, h, min] = match;
    return `${year}/${m.padStart(2, "0")}/${d.padStart(2, "0")} ${h.padStart(2, "0")}:${min}`;
  }

  // 沒時間（只有日期）
  match = dateStr.match(/(\d{1,2})\/(\d{1,2})/);
  if (match) {
    let [, m, d] = match;
    return `${year}/${m.padStart(2, "0")}/${d.padStart(2, "0")}`;
  }

  return dateStr;
}
//company
function cleanCompanyName(name) {
  if (!name) return "";

  return name
    .replace("さま", "")
    .replace("様", "")
    .trim();
}

//stage
function normalizeStage(stage) {
  if (!stage) return "";

  if (stage.includes("1次")) return "1次面接";
  if (stage.includes("2次")) return "2次面接";
  if (stage.includes("最終")) return "最終面接";

  return "面接";
}

//status
function getStatus(dateStr) {
  if (!dateStr) return "";

  const [datePart, timePart] = dateStr.split(" ");
  if (!datePart) return "";

  const [y, m, d] = datePart.split("/").map(Number);
  const [h = 0, min = 0] = (timePart || "0:0").split(":").map(Number);

  const target = new Date(y, m - 1, d, h, min);

  return target < new Date() ? "完了" : "予定";
}

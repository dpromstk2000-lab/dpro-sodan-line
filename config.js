window.DPRO_CONFIG = Object.freeze({
  systemCode: "SODAN",
  appName: "DPRO 相談支援事業所 LINE",
  version: "SODAN-13-R1-WEB-20260730",
  environment: "demo",
  officeCode: "dpro_sodan_demo",
  workerUrl: "https://dpro-sodan-line-api.dpromstk2000.workers.dev",
  liffId: "",
  memberPath: "member.html",
  staffPath: "staff.html",
  ownerPath: "owner.html",
  ownerIpadPath: "owner-ipad.html",
  systemCheckPath: "system-check.html",
  timezone: "Asia/Tokyo"
});

// R13C support UI only; existing configuration above unchanged.
(()=>{const script=document.createElement('script');script.src=new URL('sodan-support.js',document.currentScript?.src||location.href).href;script.defer=true;document.head.appendChild(script);})();

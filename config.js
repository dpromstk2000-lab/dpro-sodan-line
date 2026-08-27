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

// DPRO Tutorial Standard V1.1: additive UI-only loader. No business/API mutation.
(()=>{
  if(document.querySelector('script[data-dpro-tutorial-loader],script[src$="/tutorial.js"],script[src="tutorial.js"]')) return;
  const current=document.currentScript;
  const script=document.createElement('script');
  script.src=new URL('tutorial.js',current?.src||location.href).href;
  script.async=false;
  script.dataset.dproTutorialLoader='1';
  document.head.appendChild(script);
})();

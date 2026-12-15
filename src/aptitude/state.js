export function emptyForm() {
  return {
    ready: "",
    lastname: "",
    firstname: "",
    age: "",
    whatsapp: "",
    telegram: "",
    nationality: "",
    nationalityIso: "",
    country: "",
    countryIso: "",
    docs: [],
    french_level: "",
    languages: "",
    lang_scores: {},
    has_job: "",
    job_now: "",
    bio: "",
    motivation: "",
    va_exp: "",
    va_months: "",
    platforms: [],
    va_tools: "",
    va_clients: "",
    va_volume: "",
    va_peak: "",
    va_avg: "",
    follow_sop: "",
    va_sops: "",
    concurrent: "",
    missions: [],
    va_premium: "",
    va_left: "",
    salary: "",
    currency: "FCFA",
    salary_note: "",
    availability: "",
    hours_day: "",
    days_week: "",
    night_work: "",
    night_detail: "",
    late: "",
    screen_share: "",
    incident: "",
    approach: "",
    approach_why: "",
    s1_reply: "",
    s1_why: "",
    s2_reply: "",
    s2_why: "",
    s3_reply: "",
    s3_why: "",
    s4_reply: "",
    s4_why: "",
    s5_reply: "",
    s5_why: "",
    s6_reply: "",
    s6_why: "",
    s7_reply: "",
    s7_why: "",
    s8_reply: "",
    s8_why: "",
    sale_process: "",
    sale_why: "",
    sale_refuse: "",
    sale_option: "",
    sale_option_why: "",
    sale_tiers: "",
    sale_oneshot: "",
    sale_whale: "",
    sale_silent: "",
    sale_care: "",
    computer: "",
    battery: "",
    power: "",
    wifi: "",
    kit: [],
    outage_freq: "",
    outage_len: "",
    outage_work: "",
    french_score: "",
    confirm_exact: "",
    confirm_discipline: "",
    extra_note: ""
  };
}

export function emptyFiles() {
  return {
    passeport: null,
    cni: null,
    permis: null,
    speedtest: null,
    typing: null,
    french: null,
    proofs: [],
    langcerts: []
  };
}

export function setField(form, name, value) {
  return { ...form, [name]: value };
}

export function toggleList(form, name, value) {
  var list = form[name] || [];
  return {
    ...form,
    [name]: list.includes(value) ? list.filter(function (v) { return v !== value; }) : list.concat(value)
  };
}

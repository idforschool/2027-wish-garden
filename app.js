// Supabase public project settings. Publishable keys are designed for browser use.
const SUPABASE_URL = "https://ieongcfiorfaqybqwfpf.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_PGTuEm5nclB8IdC4MUx4cg_fBmc9H1W";
const SHARED_PASSWORD = "105happynewyear";

const client = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
let enteredPassword = "";

const gate = document.getElementById("gate");
const garden = document.getElementById("garden");
const gateForm = document.getElementById("gateForm");
const gateError = document.getElementById("gateError");
const wishForm = document.getElementById("wishForm");
const wishList = document.getElementById("wishList");
const empty = document.getElementById("empty");
const formMessage = document.getElementById("formMessage");

gateForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const password = document.getElementById("password").value;
  if (password !== SHARED_PASSWORD) {
    gateError.textContent = "비밀번호를 다시 확인해 주세요.";
    return;
  }
  enteredPassword = password;
  const { error } = await client.rpc("get_wishes", { p_password: enteredPassword });
  if (error) {
    gateError.textContent = "데이터베이스 연결을 확인해 주세요: " + error.message;
    return;
  }
  gate.hidden = true;
  garden.hidden = false;
  loadWishes();
});

async function loadWishes() {
  wishList.innerHTML = '<p class="empty">소원을 불러오는 중이에요…</p>';
  const { data, error } = await client.rpc("get_wishes", { p_password: enteredPassword });
  if (error) {
    wishList.innerHTML = "";
    empty.hidden = false;
    empty.textContent = "소원을 불러오지 못했어요. 잠시 후 다시 시도해 주세요.";
    console.error(error);
    return;
  }
  wishList.innerHTML = "";
  empty.hidden = data.length !== 0;
  data.forEach((item, index) => {
    const card = document.createElement("article");
    card.className = "wish-card";
    const wish = document.createElement("div");
    wish.className = "wish-text";
    wish.textContent = item.wish;
    const meta = document.createElement("div");
    meta.className = "wish-meta";
    const date = item.created_at ? new Date(item.created_at).toLocaleDateString("ko-KR") : "";
    meta.textContent = `✿ ${item.name} · ${date}`;
    card.append(wish, meta);
    wishList.append(card);
  });
}

wishForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  formMessage.textContent = "소원을 정원에 심는 중이에요…";
  const name = document.getElementById("name").value.trim();
  const wish = document.getElementById("wish").value.trim();
  const { error } = await client.rpc("add_wish", {
    p_password: enteredPassword,
    p_name: name,
    p_wish: wish
  });
  if (error) {
    formMessage.textContent = "저장하지 못했어요: " + error.message;
    return;
  }
  wishForm.reset();
  formMessage.textContent = "소원이 정원에 잘 심어졌어요! 🌷";
  await loadWishes();
});

document.getElementById("refresh").addEventListener("click", loadWishes);

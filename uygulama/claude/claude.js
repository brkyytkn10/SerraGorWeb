// Diyetisyenin Claude'a izin verdiği sayfa. Supabase Auth, Claude "Bağlan" deyince buraya ?authorization_id=… ile yönlendirir.
// Oturum yalnızca bellekte tutulur; sayfa kapanınca tarayıcıda bir şey kalmaz.
const SUPABASE_URL = 'https://rphknxwhrmjxjtvwfkrr.supabase.co';
const PUBLISHABLE_KEY = 'sb_publishable_4oESheSYfHTKJrETFA9P3w_UlKMHxMw'; // herkese açık anahtar
const ALLOWED_RETURN = ['https://claude.ai', 'https://claude.com'];

const auth = supabase.createClient(SUPABASE_URL, PUBLISHABLE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
});
const authorizationId = new URLSearchParams(location.search).get('authorization_id');
const $ = (id) => document.getElementById(id);
let email = '';

function show(step) {
  for (const s of ['none', 'email', 'code', 'consent', 'busy']) $(`step-${s}`).hidden = s !== step;
  document.querySelector(`#step-${step} input`)?.focus();
}
function fail(message, step) {
  $('error').textContent = message;
  $('error').hidden = false;
  show(step);
}
/** İşlem sürerken "Yükleniyor" gösterir; beklenmeyen hatada aynı adıma döner. */
async function run(step, fn) {
  $('error').hidden = true;
  show('busy');
  try {
    await fn();
  } catch {
    fail('Bağlantı kurulamadı. İnternetini kontrol edip tekrar dene.', step);
  }
}
function goBack(url) {
  if (!ALLOWED_RETURN.includes(new URL(url).origin)) return fail('Bu istek Claude’dan gelmiyor, izin verilmedi.', 'none');
  location.replace(url);
}

$('step-email').addEventListener('submit', (e) => {
  e.preventDefault();
  run('email', async () => {
    email = $('email').value.trim().toLowerCase();
    const { error } = await auth.auth.signInWithOtp({ email, options: { shouldCreateUser: false } });
    if (error) return fail(error.status === 429 ? 'Çok sık denendi. Bir dakika sonra tekrar dene.' : 'Kod gönderilemedi. Uygulamaya girdiğin e-postayı yazdığından emin ol.', 'email');
    $('sent-to').textContent = email;
    show('code');
  });
});

$('step-code').addEventListener('submit', (e) => {
  e.preventDefault();
  run('code', async () => {
    const { data, error } = await auth.auth.verifyOtp({ email, token: $('code').value.replace(/\s/g, ''), type: 'email' });
    if (error) return fail('Kod hatalı ya da süresi dolmuş.', 'code');
    const { data: profile } = await auth.from('profiles').select('role').eq('id', data.user.id).single();
    if (profile?.role !== 'admin') return fail('Bu bağlantı yalnızca diyetisyen hesabıyla kurulabilir.', 'email');
    const details = await auth.auth.oauth.getAuthorizationDetails(authorizationId);
    if (details.error) return fail('İsteğin süresi dolmuş. Claude’a dönüp yeniden "Bağlan" de.', 'none');
    if (details.data.redirect_url) return goBack(details.data.redirect_url);
    if (!ALLOWED_RETURN.includes(new URL(details.data.redirect_uri).origin)) return fail('Bu istek Claude’dan gelmiyor, izin verilmedi.', 'none');
    $('client').textContent = details.data.client.name;
    show('consent');
  });
});

$('again').addEventListener('click', () => show('email'));

for (const [id, method] of [['approve', 'approveAuthorization'], ['deny', 'denyAuthorization']]) {
  $(id).addEventListener('click', () =>
    run('consent', async () => {
      const { data, error } = await auth.auth.oauth[method](authorizationId, { skipBrowserRedirect: true });
      if (error) return fail('İşlem tamamlanamadı. Claude’a dönüp yeniden "Bağlan" de.', 'none');
      goBack(data.redirect_url);
    }),
  );
}

show(authorizationId ? 'email' : 'none');

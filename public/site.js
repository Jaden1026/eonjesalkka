/* 별도 사이트에서만 쓰는 부분: 홈 화면에 추가 안내, 저장본 */
{
  if ('serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
  const ua = navigator.userAgent, ios = /iPhone|iPad/.test(ua), talk = /KAKAOTALK/i.test(ua), inapp = talk || /Instagram|FBAN|FBAV|NAVER\(inapp/i.test(ua), alone = navigator.standalone || matchMedia('(display-mode: standalone)').matches, phone = ios || /Android/.test(ua), box = document.getElementById('inst');
  let ask = null, off = false; try { off = Date.now() - Number(localStorage.getItem('eonje1i') || 0) < 14 * 864e5; } catch (e) {}
  const show = (t, b, f) => { if (alone || off || !phone) return; box.hidden = false; box.querySelector('p').textContent = t; const k = box.querySelector('.btn'); k.hidden = !b; k.textContent = b || ''; k.onclick = f || null; };
  box.querySelector('.rb').onclick = () => { box.hidden = true; off = true; try { localStorage.setItem('eonje1i', Date.now()); } catch (e) {} };
  if (inapp) show(ios ? '앱처럼 쓰려면 Safari에서 열어 홈 화면에 추가하세요.' : '앱처럼 쓰려면 Chrome에서 열어 홈 화면에 추가하세요.', talk ? '다른 브라우저로 열기' : '', () => { location.href = 'kakaotalk://web/openExternal?url=' + encodeURIComponent(location.href.split('#')[0]); });
  else if (ios) show('Safari 공유 버튼에서 ‘홈 화면에 추가’를 누르면 앱처럼 열려요.');
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; show('홈 화면에 추가하면 앱처럼 열려요.', '추가하기', async () => { box.hidden = true; ask.prompt(); }); });
  addEventListener('appinstalled', () => { box.hidden = true; });
}

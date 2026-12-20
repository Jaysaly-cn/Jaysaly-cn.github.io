const film = document.querySelector('#demo-video video');
const chapters = [...document.querySelectorAll('[data-time]')];
for (const chapter of chapters) {
  chapter.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || film.error || !film.canPlayType('video/mp4')) return;
    event.preventDefault();
    film.currentTime = Number(chapter.dataset.time);
    film.play().catch(error => {
      if (error.name !== 'AbortError' && film.error) location.assign(chapter.href);
    });
    if (matchMedia('(max-width: 980px)').matches) film.scrollIntoView({block:'center'});
  });
}
film.addEventListener('timeupdate', () => {
  const current = chapters.findLast(link => Number(link.dataset.time) <= film.currentTime);
  for (const link of chapters) {
    if (link === current) link.setAttribute('aria-current','true');
    else link.removeAttribute('aria-current');
  }
});

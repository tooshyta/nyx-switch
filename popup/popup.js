
document.addEventListener("DOMContentLoaded", () => {
  document.body.classList.add("ready");

  const discordButton = document.querySelector(".discord-button");

  discordButton.addEventListener("click", () => {
    discordButton.classList.add("clicked");
  });
});

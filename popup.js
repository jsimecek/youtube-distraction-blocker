"use strict";

const STORAGE_KEY = "blockedChannels";
const input = document.getElementById("channel-input");
const addBtn = document.getElementById("add-btn");
const list = document.getElementById("channel-list");

const getChannels = async () => {
  const { [STORAGE_KEY]: channels = [] } =
    await chrome.storage.sync.get(STORAGE_KEY);
  return channels;
};

const saveChannels = (channels) =>
  chrome.storage.sync.set({ [STORAGE_KEY]: channels });

const render = (channels) => {
  list.replaceChildren();
  if (channels.length === 0) {
    const empty = document.createElement("li");
    empty.className = "empty";
    empty.textContent = "No channels blocked yet";
    list.appendChild(empty);
    return;
  }
  for (const name of channels) {
    const li = document.createElement("li");
    li.textContent = name;
    const btn = document.createElement("button");
    btn.className = "remove";
    btn.textContent = "x";
    btn.addEventListener("click", () => remove(name));
    li.appendChild(btn);
    list.appendChild(li);
  }
};

const add = async () => {
  const name = input.value.trim();
  if (!name) return;
  const channels = await getChannels();
  if (channels.some((c) => c.toLowerCase() === name.toLowerCase())) return;
  channels.push(name);
  await saveChannels(channels);
  input.value = "";
  render(channels);
};

const remove = async (name) => {
  const channels = await getChannels();
  const updated = channels.filter((c) => c !== name);
  await saveChannels(updated);
  render(updated);
};

addBtn.addEventListener("click", add);
input.addEventListener("keydown", (e) => {
  if (e.key === "Enter") add();
});

getChannels().then(render);

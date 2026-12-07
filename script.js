
const $ = id => document.getElementById(id);

const state = {
    hunger: 25,
    happy: 80,
    energy: 85,
    clean: 90,
    level: 1,
    xp: 0,
    sleeping: false
};

const clamp = n => Math.max(0, Math.min(100, n));

function update() {
    for (const key of ['hunger', 'happy', 'energy', 'clean']) {
        $(key + 'Text').textContent =
            Math.round(state[key]) + '%';

        $(key + 'Bar').style.width =
            state[key] + '%';
    }

    $('level').textContent = '⭐ Level ' + state.level;

    let mood = '😊 Dina sedang senang';

    if (state.sleeping) {
        mood = '😴 Dina sedang tidur';
    } else if (state.hunger > 75) {
        mood = '🥺 Dina lapar';
    } else if (state.happy < 30) {
        mood = '😢 Dina sedih';
    } else if (state.energy < 20) {
        mood = '🥱 Dina mengantuk';
    } else if (state.clean < 25) {
        mood = '🫧 Dina ingin mandi';
    }

    $('mood').textContent = mood;
}

function say(text) {
    $('speech').textContent = text;
}

function animate(kind = 'bounce') {
    const el = $('character');

    el.classList.remove('bounce', 'wiggle', 'sleep');

    void el.offsetWidth;

    el.classList.add(kind);
}

function hearts(symbol = '💖') {
    const stage = $('stage');

    const el = document.createElement('div');

    el.className = 'hearts';
    el.textContent = symbol;

    el.style.left = (40 + Math.random() * 20) + '%';
    el.style.top = (42 + Math.random() * 20) + '%';

    stage.appendChild(el);

    setTimeout(() => el.remove(), 1000);
}

function gain(n) {
    state.xp += n;

    if (state.xp >= 100) {
        state.xp -= 100;
        state.level++;

        say('Yeay! Dina naik ke Level ' + state.level + '! 🎉');

        hearts('⭐');
    }
}

function act(type) {

    if (state.sleeping && type !== 'sleep') {
        state.sleeping = false;
        say('Dina bangun! Selamat pagi! ☀️');
    }

    if (type === 'pet') {
        state.happy = clamp(state.happy + 9);
        state.energy = clamp(state.energy - 1);

        say('Hehehe, geli! Dina suka dielus! 💕');

        animate('wiggle');
        hearts();

        gain(8);
    }

    if (type === 'play') {

        if (state.energy < 15) {
            say('Dina capek. Istirahat dulu, ya! 😴');
            return;
        }

        state.happy = clamp(state.happy + 16);
        state.energy = clamp(state.energy - 14);
        state.hunger = clamp(state.hunger + 7);
        state.clean = clamp(state.clean - 5);

        say('Horeee! Seru sekali bermain denganmu! ⚽');

        animate('bounce');
        hearts('✨');

        gain(15);
    }

    if (type === 'sleep') {

        state.sleeping = !state.sleeping;

        if (state.sleeping) {
            say('Zzz... Dina tidur dulu, ya. 😴');
            animate('sleep');
        } else {
            state.energy = clamp(state.energy + 30);

            say('Dina sudah segar kembali! ☀️');

            animate('bounce');
        }
    }

    if (type === 'bath') {

        state.clean = clamp(state.clean + 35);
        state.happy = clamp(state.happy + 5);

        say('Byurrr! Dina jadi bersih dan wangi! 🫧');

        animate('wiggle');
        hearts('🫧');

        gain(10);
    }

    update();
}

['pet', 'play', 'sleep', 'bath'].forEach(id => {
    $(id).addEventListener('click', () => act(id));
});

document.querySelectorAll('.food').forEach(btn => {

    btn.addEventListener('click', () => {

        if (state.sleeping) {
            state.sleeping = false;
        }

        if (state.hunger <= 0) {
            say('Dina sudah kenyang. Makasih! 💗');
            return;
        }

        state.hunger = clamp(state.hunger - 22);
        state.happy = clamp(state.happy + 7);
        state.clean = clamp(state.clean - 2);

        say(
            'Nyam nyam ' +
            btn.dataset.food +
            '! Terima kasih sudah memberiku makan! 😋'
        );

        animate('bounce');
        hearts(btn.dataset.food);

        gain(10);

        update();
    });

});

let touchStart = null;

$('character').addEventListener('pointerdown', e => {
    touchStart = {
        x: e.clientX,
        y: e.clientY
    };
});

$('character').addEventListener('pointerup', e => {

    if (!touchStart) return;

    const dx = e.clientX - touchStart.x;
    const dy = e.clientY - touchStart.y;

    touchStart = null;

    if (Math.abs(dx) + Math.abs(dy) > 18) {
        act('pet');
    }
});

$('stage').addEventListener('click', e => {

    if (
        e.target === $('stage') ||
        e.target.classList.contains('sun') ||
        e.target.classList.contains('cloud')
    ) {
        act('pet');
    }

});

setInterval(() => {

    if (!state.sleeping) {

        state.hunger = clamp(state.hunger + 1.2);
        state.energy = clamp(state.energy - 0.45);
        state.clean = clamp(state.clean - 0.25);

    } else {

        state.energy = clamp(state.energy + 3);
        state.hunger = clamp(state.hunger + 0.5);

        if (state.energy >= 100) {

            state.sleeping = false;

            say('Dina bangun dengan penuh energi! ☀️');

            animate('bounce');
        }
    }

    update();

}, 5000);

update();

'use strict';

window.GameMusic = (() => {
  const SAMPLE_RATE = 24000;
  const STEPS_PER_BAR = 16;

  // Chords are semitone offsets from the tonic, with the bass note first.
  const chords = {
    I: [0, 4, 7, 14], i: [0, 3, 7, 12], i9: [0, 3, 7, 14],
    ii: [2, 5, 9, 12], bII: [1, 5, 8, 13], bIII: [3, 7, 10, 14],
    IV: [5, 9, 12, 16], iv: [5, 8, 12, 15], v: [7, 10, 14, 17],
    V: [7, 11, 14, 17], bVI: [-4, 0, 3, 10], vi: [-3, 0, 4, 9],
    bVII: [-2, 2, 5, 9], ivLow: [-7, -3, 0, 5], bIIILow: [-5, -2, 2, 7],
    sus: [0, 5, 7, 14], fifth: [0, 7, 12, 19], tritone: [6, 9, 12, 18],
    cluster: [0, 1, 7, 15]
  };

  // Each phrase has four bars. Notes use sixteenth-step:semitones-from-tonic:length-in-steps.
  function score(title, tonic, bpm, harmony, phrase, answer) {
    const melody = `${phrase}|${answer}`.split('|').map(bar =>
      bar.trim().split(/\s+/).map(note => note.split(':').map(Number)));
    return { title, tonic, bpm, harmony: harmony.split(' ').map(chord => chords[chord]), melody };
  }

  const campaign = [
    { style: 'ice', phases: [
      score('Geada ao Amanhecer', 52, 70, 'i9 bVI iv bVII i9 bIII bVI v',
        '0:19:7 10:24:5 | 2:22:5 10:19:4 | 0:20:6 11:15:4 | 4:17:5 12:14:4',
        '0:19:8 11:26:4 | 1:27:4 8:22:6 | 3:24:7 13:15:3 | 0:14:6 9:22:5'),
      score('Lago de Vidro', 55, 67, 'sus i9 bIII bVI iv sus bVII i',
        '3:26:7 12:24:4 | 0:27:5 8:19:6 | 0:22:9 13:19:3 | 6:15:8',
        '0:20:5 7:24:4 13:27:3 | 3:26:8 14:17:2 | 1:21:5 9:17:5 | 4:15:4 10:12:6'),
      score('Passagem das Agulhas', 50, 74, 'i bVII bIII v bVI iv i9 V',
        '1:15:4 7:19:7 | 4:21:4 12:17:4 | 0:22:5 7:26:6 | 2:29:6 11:22:5',
        '4:24:6 12:20:4 | 1:27:7 12:20:4 | 2:19:6 12:14:4 | 0:17:5 9:23:6'),
      score('Sob a Aurora', 57, 69, 'bVI bIII i9 iv bVII sus bVI v',
        '0:24:9 13:27:3 | 4:31:7 13:29:3 | 0:26:6 8:27:7 | 3:20:5 10:24:5',
        '5:22:6 13:21:3 | 1:19:4 7:24:8 | 3:27:6 13:20:3 | 3:22:5 11:26:5'),
      score('Coração da Nevasca', 49, 77, 'i bII iv i9 bVI tritone bII V',
        '0:24:5 8:19:5 | 2:25:7 12:20:4 | 0:17:4 6:20:4 12:27:4 | 5:26:8',
        '0:27:7 10:24:5 | 2:30:8 13:21:3 | 1:25:4 8:20:7 | 2:23:6 10:19:5'),
      score('Trono de Cristal', 53, 72, 'iv i9 bVI bIII bII iv V i',
        '0:20:6 9:27:6 | 4:31:5 12:26:4 | 0:32:7 10:27:5 | 2:34:7 13:31:3',
        '1:32:6 10:29:5 | 0:27:5 8:24:4 13:20:3 | 3:29:6 11:23:4 | 0:24:6 10:19:6')
    ] },
    { style: 'volcano', phases: [
      score('Cinzas na Encosta', 45, 76, 'i fifth bVI i bII iv bVI V',
        '0:12:6 9:15:5 | 0:19:4 6:14:3 10:12:4 | 1:8:7 11:15:4 | 0:12:5 8:19:6',
        '2:13:5 8:17:3 12:20:4 | 0:17:6 10:15:5 | 2:20:4 7:24:4 12:15:4 | 0:19:5 8:23:7'),
      score('Rios de Brasa', 43, 81, 'bVI i bVII iv bIII i bII V',
        '0:15:4 5:12:3 10:8:6 | 2:19:5 10:15:4 | 0:10:6 10:17:5 | 2:20:4 7:24:4 12:17:4',
        '0:22:5 7:19:3 12:15:4 | 2:24:5 10:19:5 | 0:25:5 7:20:4 12:17:4 | 0:23:4 7:26:4 12:19:4'),
      score('Câmara de Magma', 48, 79, 'i bII i tritone iv bVI tritone i',
        '2:7:6 10:12:5 | 0:8:5 8:13:6 | 3:15:4 8:19:5 | 0:18:6 10:21:5',
        '0:20:4 5:24:5 12:27:4 | 0:24:7 11:20:5 | 1:18:4 7:21:4 12:24:4 | 0:19:5 7:15:4 12:12:4'),
      score('Ponte de Basalto', 46, 84, 'fifth v bVI iv bVII bII iv V',
        '0:19:4 6:12:3 12:19:4 | 2:22:6 11:14:5 | 0:15:4 6:20:4 12:24:4 | 3:27:7 12:24:4',
        '0:21:6 9:26:6 | 2:25:6 10:20:5 | 0:17:5 7:20:4 12:27:4 | 0:26:4 6:23:4 12:19:4'),
      score('Prenúncio da Erupção', 42, 87, 'cluster iv bII i tritone bVI bII V',
        '1:13:4 6:12:4 11:7:4 | 0:8:6 9:17:5 | 2:20:5 10:25:5 | 0:24:6 10:15:5',
        '0:18:5 6:21:4 11:24:5 | 2:27:5 10:32:5 | 0:29:5 7:25:4 12:20:4 | 0:19:4 5:23:4 11:26:5'),
      score('A Forja do Dragão', 47, 91, 'i9 bIII tritone bVI iv bII V i',
        '0:12:3 4:19:4 10:24:6 | 0:27:5 7:22:4 12:19:4 | 1:18:4 6:24:4 12:30:4 | 0:27:8 11:20:5',
        '0:29:6 8:27:4 13:20:3 | 0:25:4 5:29:4 10:32:6 | 0:31:4 6:26:4 12:23:4 | 0:24:5 7:19:4 12:12:4')
    ] },
    { style: 'forest', phases: [
      score('Trilha das Samambaias', 55, 78, 'I IV vi ii I bIII IV V',
        '0:16:3 4:19:3 8:21:3 12:19:4 | 0:17:6 9:21:3 13:24:3 | 1:21:4 7:16:3 12:12:4 | 2:14:5 9:17:6',
        '0:16:4 5:19:3 9:24:6 | 1:22:5 8:19:3 12:15:4 | 0:17:4 6:21:4 12:24:4 | 0:23:6 9:19:6'),
      score('Clareira dos Vagalumes', 52, 74, 'vi I IV I ii vi IV I',
        '3:21:5 10:24:5 | 0:28:6 8:26:4 13:24:3 | 1:21:4 6:24:4 11:29:5 | 0:28:8 12:19:4',
        '2:17:5 9:21:5 | 1:24:4 6:21:4 12:16:4 | 0:17:4 6:21:4 12:17:4 | 0:16:4 7:19:3 11:24:5'),
      score('Sobre as Copas', 57, 86, 'I bVII IV I vi ii bVII I',
        '0:19:4 5:24:3 9:28:5 | 0:26:4 6:21:3 11:22:5 | 0:21:4 5:24:3 9:29:6 | 1:28:6 10:24:5',
        '0:21:4 5:28:3 9:24:6 | 3:26:4 9:29:5 | 0:29:3 4:26:3 8:22:3 12:21:4 | 0:19:5 8:16:7'),
      score('Passos entre Raízes', 50, 83, 'i IV bVII i bIII IV v i9',
        '2:12:3 6:15:3 10:17:3 14:19:2 | 1:21:4 7:24:3 12:21:4 | 0:22:5 7:17:3 12:14:4 | 0:15:3 4:19:3 9:24:6',
        '0:22:5 8:19:4 13:15:3 | 1:17:3 5:21:3 10:28:6 | 0:26:5 8:22:3 12:19:4 | 2:15:4 9:12:6'),
      score('Santuário da Folhagem', 54, 72, 'IV I ii bVII I IV vi I',
        '0:17:5 7:21:6 | 2:19:5 9:16:5 | 0:14:4 6:17:4 12:21:4 | 4:22:7 13:17:3',
        '0:16:7 10:24:4 | 1:29:8 13:24:3 | 0:21:4 6:24:4 12:16:4 | 1:19:5 9:12:6'),
      score('O Guardião do Bosque', 53, 80, 'i9 bVI bIII IV iv bVII V i',
        '0:19:4 5:15:3 9:12:6 | 1:20:5 9:24:6 | 0:22:4 5:26:3 9:27:6 | 0:28:5 7:24:3 12:21:4',
        '0:27:4 6:24:4 12:20:4 | 0:22:3 4:26:4 11:29:5 | 1:31:5 8:29:3 12:23:4 | 0:24:5 9:19:6')
    ] },
    { style: 'desert', phases: [
      score('Caravana ao Luar', 50, 86, 'I bII iv I bVII bII iv V',
        '0:12:3 3:13:1 4:16:4 10:19:5 | 1:20:3 5:17:2 8:13:5 | 0:17:4 6:20:3 10:24:5 | 2:16:3 6:19:3 10:24:5',
        '0:22:4 6:21:2 10:17:5 | 0:25:3 4:29:3 8:25:2 11:20:4 | 1:24:4 6:20:3 10:17:5 | 1:19:3 5:22:3 10:23:5'),
      score('Mercado dos Ventos', 55, 94, 'I iv I bII bVII I bII I',
        '0:16:2 2:17:2 4:19:3 8:16:3 12:12:4 | 0:17:3 4:20:3 8:24:5 | 0:23:1 1:24:3 6:19:3 11:16:4 | 0:20:3 4:25:3 8:29:3 12:25:4',
        '0:22:3 4:26:3 8:29:5 | 2:28:3 6:24:3 10:19:5 | 0:20:2 2:19:2 4:17:3 9:13:5 | 0:12:3 5:16:3 10:19:5'),
      score('Dunas Cantantes', 48, 82, 'i bII bVII i iv bVI bII V',
        '0:19:5 7:20:1 8:19:3 12:15:4 | 1:17:2 4:13:4 10:20:5 | 0:22:4 6:21:2 9:17:6 | 2:15:3 6:12:3 10:19:5',
        '0:24:5 7:27:2 10:29:5 | 0:27:3 4:24:3 8:20:5 | 0:25:4 6:29:4 12:25:4 | 1:26:4 7:23:3 12:19:4'),
      score('Oásis Oculto', 53, 84, 'iv I bII bVII I iv bII I',
        '1:24:5 7:20:2 10:17:5 | 0:16:3 4:19:4 10:24:5 | 0:25:1 1:24:2 3:25:4 10:29:5 | 0:26:5 8:22:3 12:17:4',
        '1:16:3 5:19:3 10:28:5 | 0:27:3 4:24:3 8:20:5 | 0:17:2 3:20:3 8:25:6 | 0:24:4 6:19:4 12:12:4'),
      score('Palácio de Areia', 52, 92, 'I bII bVII I bII iv V I',
        '0:19:3 4:24:3 8:23:1 9:24:3 13:28:3 | 0:29:5 7:25:3 11:20:5 | 0:21:4 6:22:3 11:26:5 | 0:28:3 4:24:3 8:19:5',
        '0:25:3 4:29:3 8:32:5 | 0:31:3 4:32:2 7:29:3 12:27:4 | 0:26:4 6:23:2 9:22:2 12:19:4 | 2:24:4 8:19:3 12:16:4'),
      score('A Vigília do Escorpião', 45, 96, 'I iv bII I bVII bII V I',
        '0:12:2 3:16:2 6:19:2 9:20:1 10:19:4 | 0:17:3 4:20:3 8:24:3 12:27:4 | 0:25:3 4:29:3 8:25:3 12:20:4 | 0:19:5 8:16:2 12:12:4',
        '0:22:3 4:26:3 8:29:5 | 0:32:3 4:29:3 8:25:3 12:20:4 | 0:19:2 3:23:3 8:26:2 11:29:4 | 0:28:3 4:24:3 8:19:3 12:12:4')
    ] },
    { style: 'cosmos', phases: [
      score('Sinais na Órbita', 48, 66, 'sus bIII i9 bVII sus tritone bVI v',
        '0:26:8 11:19:4 | 4:27:7 13:22:3 | 2:24:5 10:15:6 | 3:21:8',
        '0:29:6 8:26:6 | 5:30:7 14:21:2 | 2:27:7 13:20:3 | 0:26:5 8:22:6'),
      score('Mar de Nebulosas', 51, 64, 'i9 bVI sus bIII iv i9 tritone bVII',
        '3:27:7 12:31:4 | 0:32:8 12:27:4 | 4:29:7 13:24:3 | 1:26:6 9:22:6',
        '0:32:6 9:27:5 | 3:26:6 12:19:4 | 0:30:10 14:24:2 | 0:22:6 9:21:5'),
      score('Entre Dois Sóis', 55, 75, 'I tritone sus i9 bIII I bVII V',
        '0:28:5 7:31:6 | 0:30:7 12:33:4 | 3:29:5 10:26:5 | 0:27:6 10:24:5',
        '0:34:7 12:31:4 | 1:28:4 7:26:4 12:24:4 | 2:29:7 12:22:4 | 0:23:5 8:26:7'),
      score('Deriva Gravitacional', 47, 71, 'fifth bII i9 tritone bVI sus iv cluster',
        '4:19:4 11:24:5 | 0:20:6 8:25:6 | 1:26:8 13:19:3 | 6:18:7',
        '0:20:5 7:27:8 | 2:29:6 11:26:5 | 0:27:4 6:24:5 12:20:4 | 2:19:5 10:13:6'),
      score('Horizonte de Eventos', 44, 68, 'cluster tritone bVI bII i9 tritone iv cluster',
        '0:13:8 12:19:4 | 3:18:7 13:21:3 | 1:20:8 12:27:4 | 0:25:8 12:17:4',
        '0:15:4 6:19:4 12:26:4 | 1:30:7 11:24:5 | 0:27:5 8:20:6 | 3:15:6 12:13:4'),
      score('O Silêncio das Estrelas', 46, 73, 'sus cluster bVI v bII tritone V i9',
        '2:24:7 12:29:4 | 0:25:6 9:31:6 | 0:32:4 6:27:3 10:24:5 | 1:29:6 10:22:6',
        '0:25:5 7:29:4 13:32:3 | 1:33:5 8:30:6 | 2:31:4 8:26:3 12:23:4 | 0:24:7 11:19:5')
    ] }
  ];

  const frontier = [
    { style: 'cosmos', phases: campaign[4].phases.map(track => ({ ...track, tonic: track.tonic - 5, bpm: track.bpm - 4 })) },
    { style: 'raidTerra', phases: campaign[1].phases.map(track => ({ ...track, tonic: track.tonic - 2, bpm: track.bpm + 6 })) },
    { style: 'forest', phases: campaign[0].phases.map(track => ({ ...track, tonic: track.tonic + 5, bpm: track.bpm + 3 })) },
    { style: 'raidUniverso', phases: campaign[4].phases.map(track => ({ ...track, tonic: track.tonic - 7, bpm: track.bpm + 5 })) }
  ];

  const modes = {
    endless: score('A Última Vigília', 48, 88, 'i v bVI bVII i bIII iv V',
      '0:12:3 4:19:3 8:15:3 12:19:4 | 0:14:3 4:22:3 8:19:3 12:22:4 | 0:15:4 6:20:4 12:24:4 | 0:17:3 4:21:3 8:22:6',
      '0:24:5 8:19:3 12:15:4 | 0:22:3 4:26:3 8:27:6 | 0:24:3 4:20:3 8:17:6 | 0:19:3 4:23:3 9:26:6'),
    raidTerra: score('O Cerco à Terra', 41, 85, 'fifth bVI iv bII i bVII V i',
      '0:7:7 10:12:5 | 0:8:4 6:15:8 | 0:17:4 5:20:5 12:24:4 | 0:20:9 12:13:4',
      '0:12:4 5:19:4 10:24:6 | 0:22:4 6:21:4 11:17:5 | 0:19:4 5:23:4 11:26:5 | 0:24:5 7:19:4 12:12:4'),
    raidUniverso: score('O Abismo Observa', 39, 76, 'cluster tritone bII bVI cluster iv tritone V',
      '0:13:9 12:19:4 | 1:18:7 11:24:5 | 0:25:8 12:20:4 | 0:20:5 8:15:6',
      '1:24:4 6:25:2 10:27:6 | 0:32:7 10:27:5 | 0:30:8 12:21:4 | 0:23:5 8:29:6'),
    extraction: score('A Rota do Egeu', 55, 89, 'i9 IV bVII bIII i iv bVI v',
      '0:15:3 4:19:3 8:21:3 12:24:4 | 1:21:2 4:24:3 8:28:3 12:29:4 | 0:26:4 6:22:3 10:17:5 | 0:19:3 4:22:3 8:27:6',
      '0:24:3 4:27:2 7:26:2 10:19:5 | 0:20:3 4:24:3 8:27:6 | 0:24:4 6:20:3 10:15:5 | 0:14:3 4:19:3 8:22:3 12:26:4'),
    training: score('Pátio em Repouso', 57, 66, 'I vi IV I ii IV vi I',
      '0:16:6 10:19:5 | 4:21:8 | 1:17:5 9:21:6 | 0:24:6 10:19:5',
      '3:14:4 9:17:6 | 1:21:6 11:24:5 | 4:16:6 12:21:4 | 0:19:5 8:12:7')
  };

  const menuScore = score('À Luz da Fortaleza', 50, 84, 'i9 bVII bIIILow ivLow i9 bVII bIIILow ivLow',
    '2:7:7 10:14:5 | 2:12:7 10:12:5 | 2:15:7 10:10:5 | 2:14:7 10:7:5',
    '2:12:7 10:9:5 | 2:10:7 10:7:5 | 2:7:7 10:12:5 | 2:9:7 10:15:5');

  const styles = {
    menu: { lead: 'harp', pad: 'strings', bass: [0] },
    ice: { lead: 'chime', pad: 'air', bass: [0], echo: 3, drum: 'wood', beat: [8] },
    volcano: { lead: 'horn', pad: 'reed', bass: [0, 8], drum: 'deep', beat: [0, 8], build: true },
    forest: { lead: 'flute', pad: 'strings', bass: [0], pluck: 'harp', picking: [6, 14], drum: 'wood', beat: [4, 12] },
    desert: { lead: 'flute', pad: 'reed', bass: [0, 10], pluck: 'lute', picking: [0, 3, 6, 9, 12, 15], drum: 'hand', beat: [0, 6, 10, 14] },
    cosmos: { lead: 'synth', pad: 'orbit', bass: [0], echo: 5, drum: 'deep', beat: [8] },
    endless: { lead: 'reed', pad: 'strings', bass: [0, 4, 8, 12], pluck: 'lute', picking: [2, 6, 10, 14], drum: 'deep', beat: [0, 8] },
    raidTerra: { lead: 'horn', pad: 'strings', bass: [0, 6, 12], drum: 'deep', beat: [0, 3, 8, 11, 14], build: true },
    raidUniverso: { lead: 'synth', pad: 'orbit', bass: [0, 10], echo: 3, drum: 'deep', beat: [0, 7, 12], build: true },
    extraction: { lead: 'lyre', pad: 'air', bass: [0, 8], pluck: 'lute', picking: [2, 5, 8, 11, 14], drum: 'hand', beat: [0, 5, 8, 13] },
    training: { lead: 'flute', pad: 'air', bass: [0], pluck: 'harp', picking: [6, 14], drum: 'wood', beat: [] }
  };

  const difficultyNames = { normal: 0, dificil: 1, extremo: 2, hardcore: 3 };
  const tempos = [1, 1.12, 1.25, 1.40];
  const extraBeats = [[], [4, 11], [2, 4, 10, 11, 12, 14], [1, 2, 3, 4, 6, 9, 10, 11, 12, 14, 15]];
  const menu = { key: 'menu', score: menuScore, style: styles.menu, difficulty: 0 };

  function matchTheme({ mode, world, phase, raidWorld, difficulty, continuing }) {
    const level = difficultyNames[difficulty] ?? 0;
    if (mode === 'campaign' && !continuing) {
      const region = campaign[world] ?? frontier[world - campaign.length] ?? campaign[0];
      const track = region.phases[phase] ?? region.phases[0];
      return { key: `campaign:${world}:${region.phases.indexOf(track)}:${level}`, score: track, style: styles[region.style], difficulty: level };
    }

    let name = mode;
    if (continuing) name = 'endless';
    if (mode === 'coinRush') name = 'raidTerra';
    if (mode === 'raid') name = raidWorld && raidWorld !== 'terra' ? 'raidUniverso' : 'raidTerra';
    if (!Object.hasOwn(modes, name)) name = 'training';
    return { key: `${name}:${level}`, score: modes[name], style: styles[name], difficulty: level };
  }

  // Partials define the tone color. Bend is the attack pitch in cents above the note.
  const instruments = {
    air:     { partials: [1, 0.08, 0.12, 0.03], attack: 0.55, sustain: 0.40, release: 0.45 },
    strings: { partials: [1, 0.26, 0.32, 0.13, 0.08], attack: 0.31, sustain: 0.34, release: 0.41 },
    reed:    { partials: [1, 0.15, 0.49, 0.09, 0.13], attack: 0.17, sustain: 0.25, release: 0.25 },
    orbit:   { partials: [1, 0.02, 0.22, 0.04, 0.05], attack: 0.80, sustain: 0.52, release: 0.70, shimmer: [2.009, 0.40] },
    chime:   { partials: [1, 0.24, 0.08], attack: 0.010, sustain: 0.035, release: 0.62, shimmer: [2.71, 0.44] },
    harp:    { partials: [1, 0.49, 0.25, 0.17], attack: 0.012, sustain: 0.045, release: 0.41 },
    lute:    { partials: [1, 0.65, 0.46, 0.20, 0.17, 0.09], attack: 0.009, sustain: 0.027, release: 0.22 },
    lyre:    { partials: [1, 0.84, 0.15, 0.28, 0.05], attack: 0.012, sustain: 0.052, release: 0.32 },
    flute:   { partials: [1, 0.19, 0.12, 0.06], attack: 0.080, sustain: 0.46, release: 0.17, bend: -31 },
    horn:    { partials: [1, 0.54, 0.23, 0.13, 0.11], attack: 0.13, sustain: 0.33, release: 0.35, bend: 28 },
    synth:   { partials: [1, 0.19, 0.04, 0.25], attack: 0.14, sustain: 0.40, release: 0.53, shimmer: [1.503, 0.24] },
    bass:    { partials: [1, 0.23, 0.11], attack: 0.08, sustain: 0.30, release: 0.20 },
    deep:    { partials: [1, 0.18, 0.36, 0.12], attack: 0.007, sustain: 0.027, release: 0.22, bend: 1000 },
    hand:    { partials: [1, 0.20, 0.40, 0.12, 0.17], attack: 0.006, sustain: 0.022, release: 0.12, bend: 570 },
    wood:    { partials: [1, 0.09, 0.35, 0.15], attack: 0.005, sustain: 0.018, release: 0.08, bend: 240 }
  };

  async function renderScore({ score, style, difficulty }) {
    const stepTime = 60 / (score.bpm * tempos[difficulty] * 4);
    const barTime = stepTime * STEPS_PER_BAR;
    const loopFrames = Math.round(SAMPLE_RATE * barTime * score.melody.length);
    const OfflineContext = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    const render = new OfflineContext(2, loopFrames + 2 * SAMPLE_RATE, SAMPLE_RATE);
    const waves = new Map();

    function note(instrument, pitch, time, duration, gain, pan = 0) {
      const { partials, attack, sustain, release, bend, shimmer } = instruments[instrument];
      if (!waves.has(instrument)) {
        const imaginary = Float32Array.of(0, ...partials);
        waves.set(instrument, render.createPeriodicWave(new Float32Array(imaginary.length), imaginary));
      }
      const oscillator = render.createOscillator();
      const envelope = render.createGain();
      const peak = time + Math.min(attack, duration * 0.45);
      const end = time + duration + release;
      const hz = 440 * 2 ** ((pitch - 69) / 12);
      oscillator.setPeriodicWave(waves.get(instrument));
      oscillator.frequency.value = hz;
      if (bend) {
        oscillator.detune.setValueAtTime(bend, time);
        oscillator.detune.linearRampToValueAtTime(0, time + Math.min(0.055, duration));
      }
      envelope.gain.setValueAtTime(0, time);
      envelope.gain.linearRampToValueAtTime(gain, peak);
      envelope.gain.exponentialRampToValueAtTime(gain * sustain, time + duration);
      envelope.gain.exponentialRampToValueAtTime(0.00001, end - 0.006);
      envelope.gain.linearRampToValueAtTime(0, end);
      if (pan && render.createStereoPanner) {
        const panner = render.createStereoPanner();
        panner.pan.value = pan;
        envelope.connect(panner).connect(render.destination);
      } else {
        envelope.connect(render.destination);
      }
      oscillator.connect(envelope);
      oscillator.start(time);
      oscillator.stop(end);

      if (shimmer) {
        const overtone = render.createOscillator();
        const level = render.createGain();
        overtone.frequency.value = hz * shimmer[0];
        level.gain.value = shimmer[1];
        overtone.connect(level).connect(envelope);
        overtone.start(time);
        overtone.stop(end);
      }
    }

    for (let bar = 0; bar < score.melody.length; bar++) {
      const chord = score.harmony[bar];
      const start = bar * barTime;
      const tonic = score.tonic;
      for (const [i, interval] of chord.entries()) {
        note(style.pad, tonic + interval, start + i * stepTime * 0.2, barTime, 0.026, (i - 1.5) * 0.27);
      }
      for (const [i, step] of style.bass.entries()) {
        const end = style.bass[i + 1] ?? STEPS_PER_BAR;
        const pitch = tonic + (i % 2 === 0 ? chord[0] - 12 : chord[2] - 24);
        note('bass', pitch, start + step * stepTime, (end - step) * stepTime * 0.82, 0.052);
      }
      for (const [i, [step, interval, length]] of score.melody[bar].entries()) {
        const time = start + step * stepTime;
        const duration = length * stepTime;
        const side = i % 2 === 0 ? -0.20 : 0.20;
        note(style.lead, tonic + interval, time, duration, 0.093, side);
        if (style.echo && length >= 5) {
          note(style.lead, tonic + interval, time + style.echo * stepTime, duration * 0.7, 0.026, -side * 3);
        }
      }
      for (const [i, step] of (style.picking ?? []).entries()) {
        note(style.pluck, tonic + 12 + chord[(i + bar) % chord.length], start + step * stepTime, stepTime * 2.3, 0.035, i % 2 ? -0.32 : 0.32);
      }
      if (style.drum) {
        const baseBeats = style.build && bar % 4 >= 2 ? [...style.beat, 13] : style.beat;
        const weight = style.build ? 0.72 + 0.10 * bar : 1;
        const pitches = { deep: [36, 43], hand: [48, 61], wood: [67, 76] }[style.drum];
        for (const step of new Set([...baseBeats, ...extraBeats[difficulty]])) {
          const accent = baseBeats.includes(step);
          note(style.drum, pitches[accent ? 0 : 1] + (step % 3), start + step * stepTime,
            stepTime * (accent ? 1.8 : 0.9), (accent ? 0.059 : 0.032) * weight, accent ? 0 : 0.28);
        }
      }
    }

    // Overlapping releases wrap around the loop. Limit both peaks and average level.
    const rendered = await render.startRendering();
    const loop = render.createBuffer(2, loopFrames, SAMPLE_RATE);
    let peak = 0;
    let energy = 0;
    for (let channel = 0; channel < 2; channel++) {
      const samples = rendered.getChannelData(channel);
      const output = loop.getChannelData(channel);
      output.set(samples.subarray(0, loopFrames));
      for (let i = loopFrames; i < samples.length; i++) output[i - loopFrames] += samples[i];
      for (const sample of output) {
        peak = Math.max(peak, Math.abs(sample));
        energy += sample * sample;
      }
    }
    const gain = Math.min(1, 0.24 / peak, 0.045 / Math.sqrt(energy / (2 * loopFrames)));
    for (let channel = 0; channel < 2; channel++) {
      const samples = loop.getChannelData(channel);
      for (let i = 0; i < samples.length; i++) samples[i] *= gain;
    }
    return loop;
  }

  return { menu, matchTheme, renderScore };
})();

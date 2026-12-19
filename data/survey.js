/*
  SURVEY DATA: real answers from the session on 11 December 2026.
  Generated from "Respostas — O Dilema de Ícaro.xlsx" (16 students, Google Form).
  Each student has a session ID (ICARO-xxxx) that pairs the before and after answers.

  Answers are coded in English; the original Portuguese options are in the comments of OPTIONS.
  Free-text answers (risks, sentence, idea, case_text) are kept in the original Portuguese.

  Data notes
  - ICARO-6113 has no after form.
  - ICARO-9415 submitted the before form after the after form, with identical answers,
    so it is marked pre_valid:false and left out of before/after comparisons.
  - The spreadsheet column "II_8_Avaliacao_Atividade" actually holds the answer to
    "which case made you think the most", not a rating of the activity. It is coded as "case".
  - "liable" allowed several answers, so it is a list.
*/

window.SURVEY = {
  SAMPLE: false,
  DATE: "2026-12-11",

  QUESTIONS: {
    heard:   "Had you heard of autonomous vehicles?",
    ride:    "Would you use an autonomous vehicle?",
    safety:  "Compared with a human driver, an autonomous vehicle is…",
    allowed: "Should they be allowed on Portuguese roads?",
    liable:  "If an autonomous vehicle causes an accident, who should be responsible? (several answers allowed)",
    changed: "Did you change your opinion during the session?",
    case:    "Which case or character made you think the most?"
  },

  // code: label shown in the charts (in order). Portuguese original in the comment.
  OPTIONS: {
    heard:   { yes: "Yes", no: "No" },                                       // Sim / Não
    ride:    { never: "Never", unlikely: "Unlikely", maybe: "Maybe",         // Nunca / Dificilmente / Talvez
               probably: "Probably yes" },                                   // Provavelmente sim
    safety:  { safer: "Safer", same: "Equally safe", less: "Less safe", dk: "Don't know" },
    allowed: { certified: "Yes, after strict certification and clear liability rules", // Sim, mas apenas após certificação rigorosa…
               no: "No", dk: "Don't know" },
    liable:  { company: "Manufacturer or operator", engineers: "Engineers who programmed it",
               state: "Regulator / State that authorised it", passenger: "Occupant / passenger", dk: "Don't know" },
    changed: { alot: "Yes, a lot", little: "A little", no: "No, not at all" },
    case:    { rita: "Rita (blind, guide dog)", manuel: "Sr. Manuel (taxi driver)", carla: "Carla (cyclist, nurse)",
               uber: "Uber crash, Arizona 2018", emergency: "Ambulances and emergency vehicles", liability: "Who is to blame in a crash" }
  },

  // Questions with several answers per student
  MULTI: ["liable"],

  RESPONSES: [
    {"id": "ICARO-6113", "start": "2026-12-11 11:16:12", "end": null, "pre": {"heard": "yes", "ride": "probably", "safety": "less", "allowed": "certified", "liable": ["company", "state", "passenger"], "risks": "Acidentes por falhas no sistema"}, "post": null, "note": "No after form: counted only in before-only numbers."},
    {"id": "ICARO-6281", "start": "2026-12-11 11:16:51", "end": "2026-12-11 12:36:26", "pre": {"heard": "yes", "ride": "maybe", "safety": "less", "allowed": "certified", "liable": ["company"], "risks": "Autoestradas e acidentes , devido a falhas no sistema"}, "post": {"ride": "maybe", "safety": "less", "allowed": "certified", "liable": ["state"], "sentence": "Um risco e deve ser muito bem testado", "changed": "little", "idea": "Que os carros automáticos devem sim ser colocados em estradas porém após vários testes.", "case": "uber", "case_text": "O caso apresentado do Uber"}},
    {"id": "ICARO-7964", "start": "2026-12-11 11:17:11", "end": "2026-12-11 12:37:43", "pre": {"heard": "yes", "ride": "never", "safety": "less", "allowed": "certified", "liable": ["company"], "risks": "falta de controlo sobre o automóvel perigo ds enganos na construção"}, "post": {"ride": "never", "safety": "less", "allowed": "no", "liable": ["company"], "sentence": "um perigo", "changed": "little", "idea": "Que se deve investir na educação da IA", "case": "carla", "case_text": "Carla, 35 anos"}},
    {"id": "ICARO-9415", "start": "2026-12-11 12:37:24", "end": "2026-12-11 12:37:19", "pre": {"heard": "yes", "ride": "never", "safety": "less", "allowed": "no", "liable": ["company", "engineers", "state"], "risks": "Morte erros na programação ou do sistema"}, "post": {"ride": "never", "safety": "less", "allowed": "no", "liable": ["company", "engineers", "state"], "sentence": "Um Perigo.", "changed": "no", "idea": "Automóveis autónomos são perigosos", "case": "carla", "case_text": "Carla"}, "pre_valid": false, "note": "Before form submitted after the after form, with identical answers: left out of before/after comparisons."},
    {"id": "ICARO-5254", "start": "2026-12-11 11:17:37", "end": "2026-12-11 12:40:08", "pre": {"heard": "no", "ride": "maybe", "safety": "same", "allowed": "certified", "liable": ["dk"], "risks": "Não sei."}, "post": {"ride": "unlikely", "safety": "less", "allowed": "dk", "liable": ["dk"], "sentence": "um automóvel com todas as programações necessárias para conduzir, que um ser humano deveria “ter”.", "changed": "little", "idea": "Que não existe um “lado certo” ou um “lado errado” acerca deste assunto, pois tanto um veículo autónomo como como um condutor pode ter os seus benefícios e os seus malefícios.", "case": "manuel", "case_text": "O caso do Sr. Manuel."}},
    {"id": "ICARO-3970", "start": "2026-12-11 11:18:06", "end": "2026-12-11 12:37:46", "pre": {"heard": "yes", "ride": "maybe", "safety": "less", "allowed": "certified", "liable": ["dk"], "risks": "A segurança e confiança na tecnologia inovadora."}, "post": {"ride": "unlikely", "safety": "same", "allowed": "certified", "liable": ["company"], "sentence": "Irregular e despensavel", "changed": "little", "idea": "Vários cenários e principalmente consequências destes veículos.", "case": "rita", "case_text": "A Rita, 30 anos, cega."}},
    {"id": "ICARO-9679", "start": "2026-12-11 11:18:10", "end": "2026-12-11 12:38:11", "pre": {"heard": "yes", "ride": "probably", "safety": "same", "allowed": "certified", "liable": ["state"], "risks": "Acidentes e falhas técnicas"}, "post": {"ride": "probably", "safety": "less", "allowed": "certified", "liable": ["company"], "sentence": "Para mim, um veículo autónomo é um veículo capaz de se deslocar sozinho, sem precisar de um condutor, utilizando sensores, câmaras e inteligência artificial para identificar obstác", "changed": "little", "idea": "Aprendi como funcionam os carros autônomos", "case": "rita", "case_text": "O da senhora cega"}},
    {"id": "ICARO-7580", "start": "2026-12-11 11:18:16", "end": "2026-12-11 12:40:07", "pre": {"heard": "yes", "ride": "probably", "safety": "dk", "allowed": "certified", "liable": ["company"], "risks": "A falha por parte de algum sensor ou algo do tipo."}, "post": {"ride": "probably", "safety": "safer", "allowed": "certified", "liable": ["company"], "sentence": "Um mais seguro carro.", "changed": "no", "idea": "Que um carro autónomo acaba por ser melhor por um lado e pior por outro no sentido em que um carro autónomo acaba por ser mais seguro e por outro se existir uma falha o condutor se for um carro nível 5 não pode fazer nada.", "case": "rita", "case_text": "O da cidadã cega."}},
    {"id": "ICARO-2994", "start": "2026-12-11 11:19:01", "end": "2026-12-11 12:38:18", "pre": {"heard": "yes", "ride": "probably", "safety": "less", "allowed": "certified", "liable": ["dk"], "risks": "Falhas na segurança"}, "post": {"ride": "maybe", "safety": "same", "allowed": "certified", "liable": ["dk"], "sentence": "Invocador, no entanto o método precisa de estudo e preparação", "changed": "alot", "idea": "A principal ideia que levo desta sessão é que os carros autónomos representam vantagens em certos cenários, e também desvantagens, dependendo da situação.", "case": "liability", "case_text": "Por exemplo o dilema da culpabilização em caso de acidentes."}},
    {"id": "ICARO-6648", "start": "2026-12-11 11:19:17", "end": "2026-12-11 12:41:16", "pre": {"heard": "yes", "ride": "maybe", "safety": "less", "allowed": "certified", "liable": ["company", "engineers"], "risks": "Os principais riscos que associo aos veículos autónomos são as falhas tecnológicas e o desemprego."}, "post": {"ride": "maybe", "safety": "less", "allowed": "certified", "liable": ["company", "passenger"], "sentence": "Para mim, um veículo autónomo é uma inovação tecnológica que proporciona uma maior inclusão social.", "changed": "alot", "idea": "A principal ideia que levo da sessão de hoje é que os veículos autónomos não são completamente confiais e pode existir erros que deverão ser verificados, devido ao facto, de não serem totalmente confiáveis a 100%.", "case": "rita", "case_text": "O caso de perspetiva de cidadão que mais me fez reflectir foi o caso da Rita de 30 anos que possuiu uma deficiência visual e com um carro autónomo estará mais inclusa na sociedade."}},
    {"id": "ICARO-9691", "start": "2026-12-11 11:19:20", "end": "2026-12-11 12:41:53", "pre": {"heard": "yes", "ride": "probably", "safety": "safer", "allowed": "certified", "liable": ["company", "state"], "risks": "Algum tipo de falha técnica da empresa fabricante ou erro associado a quem autorizou a circulação do veículo."}, "post": {"ride": "probably", "safety": "safer", "allowed": "certified", "liable": ["company", "passenger"], "sentence": "Inovador mas não totalmente seguro, já que podem existir erros", "changed": "alot", "idea": "De que os carros automatizados têm vários níveis de segurança e autonomia e que estes são mais seguros do que pensamos.", "case": "rita", "case_text": "O caso que mais me fez refletir foi o da Rita já que existiam imensas possibilidades de falhas e correções a serem feitas."}},
    {"id": "ICARO-8070", "start": "2026-12-11 11:19:34", "end": "2026-12-11 12:41:05", "pre": {"heard": "yes", "ride": "unlikely", "safety": "less", "allowed": "certified", "liable": ["engineers", "passenger"], "risks": "As pessoas adormecerem ao volante, falhas de sistema e entre outros riscos que eles podem apresentar."}, "post": {"ride": "unlikely", "safety": "less", "allowed": "certified", "liable": ["engineers", "passenger"], "sentence": "Inovador, mas pouco seguro se mal programado e o condutor estiver sem atenção ao que se passa ao seu redor.", "changed": "alot", "idea": "Carros autónomos, os seus sistemas e acidentes que podem ocorrer devido ao mau uso do veículo.", "case": "rita", "case_text": "O caso da Rita, pois fez-nos refletir sobre a inclusão social com pessoas com deficiências."}},
    {"id": "ICARO-8718", "start": "2026-12-11 11:19:53", "end": "2026-12-11 12:38:35", "pre": {"heard": "yes", "ride": "probably", "safety": "less", "allowed": "certified", "liable": ["dk"], "risks": "1. Provaveis falhas técnicas nas caixas automáticas ou no sistema. 2. Não sei"}, "post": {"ride": "maybe", "safety": "same", "allowed": "certified", "liable": ["company", "engineers", "state", "passenger"], "sentence": "Para mim, um veículo autónomo é um sistema, onde o carro consegue conduzir por ele próprio, tendo o seu próprio modelo de pensamento.", "changed": "little", "idea": "A principal ideia que levo é que os carros autónomos podem ter problemas, mas também têm vantagens, em termos de autonomia de estrada por exemplo.", "case": "uber", "case_text": "A principal perspetiva que me fez refletir foi no exemplo de 2018, no Arizona, que consistiu no atropelamento de uma mulher, que acabou por ser fatal"}},
    {"id": "ICARO-1692", "start": "2026-12-11 11:19:56", "end": "2026-12-11 12:40:07", "pre": {"heard": "yes", "ride": "maybe", "safety": "dk", "allowed": "certified", "liable": ["company", "engineers", "state"], "risks": "Falha no sistema de condução e falha nos circuitos."}, "post": {"ride": "maybe", "safety": "less", "allowed": "certified", "liable": ["company", "engineers", "state"], "sentence": "Inseguro e deve possuir kit de primeiros socorros ou algo parecido.", "changed": "no", "idea": "Ter cuidado com os carros sem piloto .", "case": "rita", "case_text": "Rita"}},
    {"id": "ICARO-6836", "start": "2026-12-11 11:20:06", "end": "2026-12-11 12:39:14", "pre": {"heard": "yes", "ride": "maybe", "safety": "same", "allowed": "certified", "liable": ["company"], "risks": "Por em risco a segurança das pessoas no automóvel."}, "post": {"ride": "maybe", "safety": "less", "allowed": "certified", "liable": ["company"], "sentence": "Um perigo em algumas circunstâncias", "changed": "little", "idea": "Como deves estar com atenção no trânsito e contribuir para o bem da sociedade.", "case": "rita", "case_text": "A Rita de 30 anos que estava cega."}},
    {"id": "ICARO-7571", "start": "2026-12-11 11:21:38", "end": "2026-12-11 12:42:24", "pre": {"heard": "yes", "ride": "unlikely", "safety": "less", "allowed": "no", "liable": ["company"], "risks": "Falhas no sistema Mais acidentes"}, "post": {"ride": "maybe", "safety": "safer", "allowed": "dk", "liable": ["dk"], "sentence": "Independente da intervenção humana, de acordo com o grau de autonomia que tiver.", "changed": "alot", "idea": "Não sei. É um dilema de Ícaro, mas penso que é importante usar a inteligência artificial sempre com supervisão humana. No caso dos carros autónomos, deve haver um mínimo de intervenção humana.", "case": "emergency", "case_text": "O caso das ambulâncias e doa veículos de emergência. Como contornar esta questão na prática?"}}
  ],

  // Teacher feedback form: not received yet.
  TEACHER: null
};

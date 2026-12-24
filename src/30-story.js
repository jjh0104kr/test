'use strict';
/* =====================================================================
   왕의 시험 이야기와 벽화
   줄 하나는 [말하는 이, 글, 벽화]. 말하는 이: n 해설, k 장수왕의 영혼, b 왕의 기억, s 삼족오, m 내 무장
   글 속의 | 는 끊는 자리다. 대화창에는 한 번에 한 토막만, 한 줄로 나온다. 한 토막은 32자를 넘기지 않는다.
   중학생이 읽고 바로 알 수 있는 말로 쓴다. 27-quiz.js의 답이 되는 이름과 해는 빼지 않는다.
   [사실]  왕들의 업적과 연대, 가족 관계, 능비, 고구려의 멸망, 고분 천장의 삼족오
   [설화]  주몽이 알에서 난 이야기, 엄체수의 물고기와 자라 다리, 송양왕과의 활쏘기
   [창작]  기억의 땅, 잊힘, 삼족오가 기억을 삼켰다는 것, 장수왕의 부탁, 모든 대사
   ===================================================================== */

/* ---------- 무장마다 다른 말 ----------
   hi 첫 만남, p2 소수림왕 앞에서, p3 광개토대왕 앞에서, p4 장수왕 앞에서, bye 마지막 */
const SAY = {
  gangmu: { hi: '고구려 산성의 칼잡이, 강무입니다.|말씀만 하십시오. 누구와 싸우면 됩니까?', p2: '저라면 그날 밤 바로 싸우러 갔을 겁니다.|그런데 왕께서는 꾹 참으셨군요.', p3: '어릴 때부터 저 깃발을 따라 달리고 싶었습니다.|좋습니다. 정면으로 가겠습니다!', p4: '폐하와 싸우라니, 마음이 무겁습니다.|그래도 폐하를 돕는 길이라면 하겠습니다.', bye: '너, 지금까지 혼자 힘들었구나.|이제 내가 같이 들어 줄게.' },
  sahyeon: { hi: '성벽을 고치는 벼리예요, 폐하!|저 새, 어디가 아픈지 보여요. 제가 고쳐 볼게요!', p2: '담이 무너지면 다들 돌부터 쌓으려고 해요.|하지만 땅부터 다져야 다시 안 무너지죠.', p3: '저렇게 빠른 말을 어떻게 멈추냐고요?|지나갈 길에 함정을 놓으면 돼요. 제 특기예요!', p4: '폐하의 비석, 저 같은 일꾼들이 돌을 날랐어요.|이름은 안 남았지만, 우리 비석이기도 해요.', bye: '봐요, 고장 난 게 아니었어요.|혼자 들기엔 너무 무거웠던 거예요. 같이 들어요!' },
  ondal: { hi: '저는 온달입니다. 폐하보다 백 년쯤 뒤에 살았지요.|힘쓰는 일이라면 저에게 맡겨 주십시오.', p2: '저도 배우기 전에는 바보라고 불렸습니다.|배우면 사람도 나라도 달라진다는 걸 압니다.', p3: '저도 잃은 땅을 찾으러 갔다가 못 돌아왔습니다.|멈추지 못하는 그 마음, 조금 알 것 같습니다.', p4: '제가 죽었을 때, 공주가 이제 돌아가자고 했답니다.|폐하께도 그 말을 해 드리고 싶습니다.', bye: '자, 이제 돌아갑시다.|당신은 할 일을 다 했습니다.' },
  seorin: { hi: '백제의 술사 서린입니다.|당신은 백제의 수도를 무너뜨린 왕이시죠.|그래도 이 세상이 사라지게 둘 수는 없어요.', p2: '그 화살을 쏜 것은 우리 백제였어요.|우리의 자랑이 이쪽에는 큰 슬픔이었군요.', p3: '백제 사람들은 저 말발굽 소리를 무서워했어요.|같은 일도 어느 편이냐에 따라 다르게 보이죠.', p4: '용서하겠다는 말은 하지 않을게요.|대신 기억할게요. 이긴 쪽도, 진 쪽도 모두요.', bye: '촛불은 꺼지기 전에 다른 초로 옮겨야 해요.|기억도 그래요. 이제 저희에게 나눠 주세요.' },
  jinmyosu: { hi: '안녕! 나는 진묘수! 무령왕님 무덤을 지켰어.|저 새도 뭔가를 지키고 있지? 나는 보면 알아!', p2: '아빠를 잃었구나. 많이 슬펐겠다.|내가 옆에 앉아 있어 줄게.', p3: '우와, 빠르다! 하지만 여기서는 뛰면 안 돼!|여기부터는 내가 지키는 길이야!', p4: '혼자 오래 지키면 외로워.|나도 천오백 년쯤 캄캄한 데 혼자 있었거든.|그래서 문이 열렸을 때 진짜 좋았어!', bye: '새야, 이제 문을 열어도 돼.|내가 해 봤는데, 하나도 안 무서워!' },
  seonhwa: { hi: '저는 선화예요.|제가 정말 있던 사람인지, 지금도 의견이 갈리죠.|그래서 잊힌다는 게 남 일 같지 않아요.', p2: '저는 노래 하나 때문에 인생이 바뀌었대요.|말과 글이 칼보다 멀리 간다는 걸 잘 알아요.', p3: '저분은 앞으로 달리기만 하네요.|제가 쉬어 가는 법을 알려 드릴게요.', p4: '저도 노래 속에서 살아남은 사람이에요.|폐하의 이야기도 제가 노래로 불러 드릴게요.', bye: '혼자 부르느라 외로웠죠?|이제 우리 같이 불러요.' },
  yuha: { hi: '신라의 화랑, 유하!|해가 꺼지면 활도 못 쏘잖아. 내가 도와줄게!', p2: '신라에 불교가 들어올 때도 누군가 목숨을 바쳤어.|새로운 걸 시작하는 건 싸움보다 어렵더라.', p3: '우리 신라를 도와준 그 군대구나. 고마웠어!|그래도 봐주지는 않을 거야!', p4: '고구려를 무너뜨린 건 우리 신라야.|그러니까 우리가 더 잘 기억해야지.', bye: '걱정 마. 별자리도 혼자 외워서 남은 게 아니야.|밤마다 여러 사람이 올려다봐서 남은 거지.' },
  bihyeong: { hi: '나는 비형. 죽은 왕의 아들이라는 이야기가 있지.|반은 귀신이니까, 이런 곳은 나한테 딱이야.', p2: '나도 아버지가 돌아가신 뒤에 태어났어.|그래서 그 마음, 조금은 알아.', p3: '이분, 죽어서도 말에서 안 내려왔네.|도깨비들도 새벽이면 집에 가는데 말이야.', p4: '부탁 하나를 천오백 년이나 들어준 친구라니.|그런 친구는 이제 쉬게 해 줘야지.', bye: '친구야, 힘든 일은 원래 여럿이 하는 거야.|나도 도깨비들이랑 같이 다리를 놨거든.' },
  yeonhwa: { hi: '연화예요! 연못에 비친 해가 자꾸 흐려져요.|해가 아픈 거죠? 제가 도와줄래요!', p2: '고구려에 불교를 처음 받아들인 왕이시죠?|화난 마음에도 연꽃은 필 수 있어요.', p3: '말 아저씨, 숨 좀 쉬어요!|연못에서는 천천히 걸어야 물고기가 안 놀라요.', p4: '할아버지, 울어도 돼요.|연꽃도 물이 많아야 피거든요.', bye: '씨앗은 숨겨 두기만 하면 안 자라요.|이제 제가 매일 물을 줄게요!' },
};
/* 고구려, 백제, 신라에서 온 이에게 장수왕이 건네는 말 */
const TO = {
  고구려: { hi: '고구려 사람이구나! 정말 반갑다.', p4: '너는 고구려 사람이지. 그래도 좋은 것만 기억하지 마라.|내가 이길 때마다 우는 사람들도 있었단다.' },
  백제: { hi: '백제에서 왔구나. 나를 미워할 만도 하지.|그런데도 와 주어서 고맙다.', p4: '475년에 나는 백제의 수도 한성을 빼앗았다.|그때 백제의 개로왕이 목숨을 잃었지.|이것도 내 이야기다. 빼놓지 말고 기억해 다오.' },
  신라: { hi: '신라 사람이구나. 우리 아버지가 신라를 도왔지.|그런데 먼 훗날, 신라가 고구려를 무너뜨렸단다.', p4: '나는 신라를 동생 나라라고 부르며 눌렀다.|너희는 백제와 손잡고 끝까지 버텼지. 대단했다.' },
};
const mine = (k, pic) => B => { const s = SAY[B.p1.char]; return s ? ['m', s[k], pic] : null; }, toYou = (k, pic) => B => { const s = TO[B.p1.C.nation]; return s ? ['k', s[k], pic] : null; };
/* 줄마다 | 에서 끊어 한 토막씩 늘어놓는다 */
const scene = L => B => L.map(q => typeof q === 'function' ? q(B) : q).filter(Boolean).flatMap(([who, s, pic]) => s.split('|').map(x => [who, x, pic]));

/* ---------- 네 불의 이야기 ---------- */
Object.assign(PHASES[1], {
  talk: scene([
    ['n', '여기는 기억의 땅이다.|누군가 이름을 불러 주면, 옛날 사람도 여기서 산다.|그래서 고구려, 백제, 신라 사람들이 모여 있다.', 'sun'],
    ['n', '그런데 요즘 사람들이 하나씩 사라지고 있다.|아무도 기억해 주지 않으면 재가 되어 흩어진다.', 'fade'],
    ['k', '와 주었구나. 나는 고구려의 왕, 장수왕이다.'],
    mine('hi'), toYou('hi'),
    ['k', '저 해를 보아라. 해 속에 발이 세 개인 까마귀가 산다.|이름은 삼족오. 이 땅을 비춰 주는 새란다.|고구려 사람들은 무덤 천장에 이 새를 그렸지.', 'sun'],
    ['k', '고구려 왕들이 잊힐 뻔한 날, 삼족오가 나섰다.|왕 네 명의 기억을 삼켜서 몸속에 숨겼지.|하지만 혼자 지키기에는 너무 긴 시간이었다.|몸속의 기억이 뜨거운 불이 되어 버렸단다.|새는 너무 아파서, 이제 누구든 공격한다.', 'swallow'],
    ['k', '저 새가 다 타 버리면 해가 꺼진다.|그러면 여기 있는 사람들이 모두 사라진다. 너도.', 'fade'],
    ['k', '새를 이길 때마다 왕의 이야기가 하나씩 풀려난다.|잘 듣고, 새가 내는 문제에 바르게 답해라.|맞히면 불이 약해지고, 틀리면 더 세진다.'],
    ['b', '너는 누구냐! 나를 쫓아온 부여 군사냐!', 'river'],
    ['k', '첫 번째 왕은 고구려를 세운 주몽이다.|쫓기던 날의 기억이라 아무도 믿지 못한단다.|활을 조심해라!', 'river'],
  ]),
  rage: '더는 도망치지 않겠다! 여기서 싸우겠다!',
  end: scene([
    ['b', '멈춰라. 너는 나를 쫓아온 사람이 아니구나.'],
    ['b', '나는 부여에서 자랐다. 어머니는 물의 신의 딸, 유화다.|사람들은 내가 알에서 태어났다고 했지.', 'egg'],
    ['b', '부여에서는 활 잘 쏘는 사람을 주몽이라고 불렀다.|그 말이 내 이름이 되었지.|왕자 대소는 내 재주가 무서워 나를 죽이려 했다.', 'egg'],
    ['b', '나는 친구들과 남쪽으로 도망쳤다.|그런데 엄체수라는 강이 앞을 막았다. 배도 없었다.|내가 크게 외치자 물고기와 자라가 떠올랐다.|우리는 그 등을 밟고 건넜다. 군사들은 못 건넜지.', 'river'],
    ['k', '그렇게 졸본에 세운 나라가 고구려다.|기원전 37년의 일이라고 전해진다.|비류국의 송양왕은 활쏘기에서 지고 나라를 바쳤지.', 'fort'],
    ['k', '고구려는 배고픈 백성을 돕기도 했다.|고국천왕은 을파소의 말을 듣고 진대법을 만들었지.|봄에 곡식을 빌려주고 가을에 갚게 한 제도란다.', 'fort'],
    ['b', '나는 도망만 친 사람이 아니다.|고구려를 연 주몽이다. 그렇게 전해 다오.', 'fort'],
    ['k', '첫 번째 불이 약해졌다!|이제 새가 문제를 낼 거다. 들은 대로 답해라.'],
  ]),
});
Object.assign(PHASES[2], {
  talk: scene([
    ['k', '두 번째 왕은 소수림왕. 나라의 틀을 만든 분이다.', 'law'],
    ['k', '371년, 백제의 근초고왕이 평양성까지 쳐들어왔다.|고국원왕은 싸우다가 화살에 맞아 돌아가셨지.|그래서 아들인 소수림왕이 왕이 되었다.', 'arrow'],
    ['b', '모두가 외쳤다. 당장 복수하자고!|나도 정말 그러고 싶었다.', 'arrow'],
    mine('p2'),
    ['b', '하지만 왕 한 명이 죽었다고 흔들리는 나라라면,|싸움에서 이겨도 금방 무너진다.|그럼 무엇부터 해야 할까? 싸우면서 답해 보아라!', 'law'],
  ]),
  rage: '법이 무너지면 나라도 무너진다!',
  end: scene([
    ['b', '나는 복수를 포기한 것이 아니다.|먼저 나라를 튼튼하게 만들기로 한 것이다.', 'law'],
    ['b', '372년, 전진이라는 나라에서 순도 스님이 왔다.|나는 불교를 받아들여 백성의 마음을 모았다.', 'law'],
    ['b', '같은 해에 태학이라는 학교를 세웠다.|나라를 이끌 인재를 기르고 싶었다.', 'school'],
    ['b', '다음 해에는 율령을 널리 알렸다.|율령은 나라를 다스리는 법이다.|이제 왕의 기분이 아니라 법으로 다스리게 되었지.', 'school'],
    ['k', '눈에 잘 안 띄는 일이라 잊히기 쉽다.|하지만 이 덕분에 고구려가 크게 뻗어 나갔단다.', 'march'],
    ['b', '나는 슬픔을 참고 나라를 바로 세운 왕이다.|소수림왕. 그렇게 전해 다오.', 'law'],
    ['k', '두 번째 불도 약해졌다!|새가 또 문제를 낸다. 잘 생각해라.'],
  ]),
});
Object.assign(PHASES[3], {
  talk: scene([
    ['k', '세 번째 왕은 우리 아버지, 광개토대왕이다.|이름은 담덕. 열여덟 살에 왕이 되셨지.', 'march'],
    ['b', '누가 내 앞을 막느냐!|북쪽도, 서쪽도, 남쪽도 달렸다. 멈춘 적이 없다!', 'march'],
    mine('p3'),
    ['k', '아버지는 서른아홉 살에 일찍 돌아가셨다.|못다 한 일이 많아서 불이 아주 뜨겁다. 조심해라!', 'march'],
  ]),
  rage: '아직이다! 아직 더 달릴 수 있다!',
  end: scene([
    ['b', '말이 지쳤구나. 땅을 밟아 보는 게 얼마 만인가.', 'march'],
    ['b', '나는 영락이라는 연호를 썼다.|연호는 해를 셀 때 붙이는 이름이다.|다른 나라 것을 빌리지 않고 우리 것을 쓴 거지.', 'march'],
    ['b', '북쪽으로 만주와 요동까지 땅을 넓혔다.|396년에는 백제 아신왕의 항복을 받았다.', 'march'],
    ['b', '400년에는 신라가 도와 달라고 했다.|군사 5만 명을 보내 왜군을 몰아냈지.', 'march'],
    ['k', '이때 고구려군이 가야 땅까지 내려갔다.|그래서 금관가야의 힘이 약해졌단다.', 'march'],
    ['k', '먼 훗날, 경주의 신라 무덤에서 청동 그릇이 나왔다.|바닥에 우리 아버지의 이름이 새겨져 있었지.', 'bowl'],
    ['b', '아들아. 땅은 말을 타고 얻을 수 있었다.|하지만 이름은 그렇게 지킬 수 없더구나.|네가 내 이야기를 적어 다오.', 'stele'],
    ['k', '예, 아버지. 그래서 제가 비석을 세웠습니다.', 'stele'],
    ['k', '그 뒤에 나는 수도를 평양으로 옮기고 남쪽으로 갔다.|신라와 백제는 나제 동맹을 맺고 맞섰지.', 'fort'],
    ['k', '이제 불은 하나 남았다.|문제에 답하고 오너라. 마지막에는 내가 기다리마.'],
  ]),
});
Object.assign(PHASES[4], {
  talk: scene([
    ['k', '마지막 불은 바로 나, 장수왕이다.', 'stele'],
    ['k', '414년, 아버지의 무덤 옆에 큰 비석을 세웠다.|높이가 6미터가 넘는 광개토대왕릉비다.|주몽의 이야기와 아버지가 한 일을 새겼지.', 'stele'],
    ['k', '427년에는 수도를 평양으로 옮겼다.|그리고 한강까지 내려가 땅을 크게 넓혔다.', 'fort'],
    toYou('p4', 'fallen'),
    ['k', '나는 아흔여덟 살까지 살았다.|장수왕은 오래 산 왕이라는 뜻이란다.|오래 살다 보니 많은 사람이 먼저 떠났다.|아들 조다도 나보다 먼저 세상을 떠났지.', 'wish'],
    ['k', '마지막 날, 나는 해를 보며 빌었다.|누구라도 좋으니 우리를 잊지 말아 달라고.|해 속의 삼족오가 그 말을 들었단다.', 'wish'],
    ['k', '저 새가 아픈 것은 바로 내 부탁 때문이다.|그 약속을 지금까지 혼자 지켜 온 거야.', 'swallow'],
    mine('p4'),
    ['k', '이제 나를 이기고, 저 새를 쉬게 해 다오.|나도 온 힘을 다하겠다. 덤벼라!', 'sun'],
  ]),
  rage: '이것이 내가 지켜 온 모든 것이다! 받아라!',
  end: scene([
    ['k', '훌륭하다! 왕 네 명의 이야기를 모두 지나왔구나.', 'stele'],
    ['k', '하지만 고구려의 끝도 알아야 한다.|668년, 신라와 당나라가 평양성을 무너뜨렸다.|칠백 년을 이어 온 고구려가 그렇게 끝났지.', 'fallen'],
    ['k', '내가 세운 비석도 잊혔다.|이끼와 덩굴이 글자를 덮어 버렸지.|사람들은 다른 나라 황제의 비석인 줄 알았단다.', 'moss'],
    ['k', '1800년대 끝 무렵에야 누군가 글자를 다시 읽었다.|비석은 늘 그 자리에 있었다.|읽어 줄 사람이 없었을 뿐이지.', 'moss'],
  ]),
  last: scene([
    ['s', '오래 무거웠다.|잊지 않으려고, 아무도 가까이 못 오게 했다.', 'sun'],
    mine('bye'),
    ['k', '이 시험은 힘만 보려는 것이 아니었다.|기억을 함께 나눌 사람을 찾고 있었지.|기억은 숨기면 사라지고, 나누면 남는단다.', 'sun'],
    ['k', '고맙다, 삼족오야. 약속은 다 지켰다.|이제 해로 돌아가 쉬어라.', 'sun'],
  ]),
  after: scene([
    ['n', '삼족오가 해로 돌아갔다. 기억의 땅이 다시 밝아졌다.|흐려졌던 이름들도 하나씩 돌아왔다.', 'dawn'],
    ['k', '누가 물으면 네가 이야기해 주렴.|왕 네 명의 이야기와, 혼자 지키던 새의 이야기를.', 'dawn'],
    ['n', '이름을 불러 주는 한, 그들은 여기에 있다.', 'dawn'],
  ]),
});

/* ---------- 말하는 이의 얼굴 ---------- */
const samFace = (ph, on = 1) => sprite(`samface.${ph}.${on}`, () => { const s = samSprite(ph, 'idle', 0), c = document.createElement('canvas'), g = c.getContext('2d'), x = s.ox + s.head[0] * 1.06, y = s.oy + s.head[1] * 1.06; c.width = c.height = 96; g.drawImage(samSun(ph, on), -10, -14); g.drawImage(s, Math.round(48 - x), Math.round(48 - y)); return c; });
function speaker(B, who) {
  if (who === 'k') return { name: '장수왕의 영혼', face: kingSpr }; if (who === 'b') return { name: `${B.P.king}의 기억`, face: () => samFace(B.ph) }; if (who === 's') return { name: '삼족오', face: () => samFace(4) };
  if (who === 'm') { const f = B.p1; return { name: f.C.name, face: () => portrait(f.char, f.doll.costume, 88, 1.7) }; } return { name: '' };
}

/* ---------- 벽화 ----------
   흙벽에 안료로 그린 고분벽화처럼 색을 줄이고 벽의 갈라짐을 남긴다 */
const MW = 480, MH = 150;
const mHorse = (i, dark) => paintSprite(`mu.horse.${i}.${dark || 0}`, 100, 88, .5, 46, 78, P => drawHorse(P, i / 6 * TAU, { r: dark ? ['#1c0c18', '#2c1420', '#442030', '#643040', '#8c4c50'] : ['#4a1c18', '#7c3428', '#b05c3c', '#dc9460', '#f8d8a0'], armor: dark ? ['#180c18', '#281420', '#3c2030', '#543040', '#74484c'] : ['#3c1418', '#702420', '#b0402c', '#e08048', '#fcd8a0'], rider: 1 }), C('#1c0a14'));
const mSam = (ph, name, i, s = .42) => paintSprite(`mu.sam.${ph}.${name}.${i}.${s}`, 176, 150, s, 88, 108, P => drawSam(P, ph, name, i / 8 * TAU), C('#1a0810'));
const mStele = (s, r = '#8c86a0') => paintSprite(`mu.stele.${s}.${r}`, 60 * s + 4 | 0, 108 * s | 0, s, 30 * s, 104 * s, P => drawStele(P, r), C('#1a0c18'));
const mStar = (p, L) => { const c = C('#ffe6a0'); p.part(0); L.forEach(([x, y], i) => { if (i) p.seg(L[i - 1][0], L[i - 1][1], x, y, '#c88c58'); }); for (const [x, y] of L) p.disc(x, y, 2.2, c); };
const mCloud = (p, x, y, k, c, s = 1) => { p.part(0); for (let i = 0; i < 3; i++) curl(p, x + i * 13 * k * s, y + (i & 1) * 4 * k, 1.7 * k, ramp(c), s); };
const mHill = (p, y, a, f, seed, c, hz) => paintHills(p, y, a, f, seed, [[0, c[0]], [.6, c[1]], [1, c[2]]], hz);
const mFire = (g, x, y, s, t) => { for (let i = 0; i < 34; i++) { const u = (t * (.7 + hash(i, 3) * .6) + hash(i, 1)) % 1, w = Math.max(1, s * (1 - u) * .11 | 0); g.globalAlpha = 1 - u * .5; g.fillStyle = ['#fff0b0', '#ffc050', '#ff8030', '#c83424'][Math.min(3, u * 3.4 + Math.abs(hash(i, 5) - .5) * 1.6 | 0)]; g.fillRect(Math.round(x + (hash(i, 5) - .5) * s * .5 * (1 - u * .7) + Math.sin(t * 6 + i) * s * .05 - w / 2), Math.round(y - u * s), w, w + 1); } g.globalAlpha = 1; };
const drift = (g, n, c, t, o = {}) => { for (let i = 0; i < n; i++) { const u = (hash(i, 7) + t * (.03 + hash(i, 8) * .05) * (o.v || 1)) % 1, x = (hash(i, 9) * MW + u * (o.x || 30)) % MW, y = o.up ? MH * (1 - u) : MH * u; g.globalAlpha = Math.sin(u * Math.PI) * (o.a || .8); g.fillStyle = c[i % c.length]; g.fillRect(x | 0, y | 0, 1 + (i % 3 === 0), 1); } g.globalAlpha = 1; };
/* 그림마다: 하늘(또는 벽) 색, 움직이지 않는 그림, 그 위에서 움직이는 것 */
const MURALS = {
  sun: { sky: [[0, '#3c1628'], [.5, '#78303c'], [1, '#b85c3c']], paint(p) { mStar(p, [[40, 40], [62, 28], [86, 34], [104, 52], [126, 60], [150, 50], [152, 74]]); mStar(p, [[352, 58], [376, 40], [398, 52], [424, 34], [444, 46]]); mCloud(p, 34, 110, 1.6, '#e0a060'); mCloud(p, 108, 126, 1.2, '#c87850'); mCloud(p, 444, 112, 1.6, '#e0a060', -1); mCloud(p, 372, 128, 1.2, '#c87850', -1); p.part(0).disc(240, 76, 68, ramp(['#c86428', '#e08834', '#f4b044', '#ffd46c', '#fff0b0']), .05); }, live(g, t) { for (let i = 0; i < 24; i++) { const a = i / 24 * TAU + t * .12; g.fillStyle = i & 1 ? '#ffd46c' : '#e07834'; for (let r = 71; r < 77 + (i & 1) * 5; r += 2) g.fillRect(Math.round(240 + Math.cos(a) * r), Math.round(76 + Math.sin(a) * r), 2, 2); } const s = mSam(4, 'fly', (t * 6 | 0) % 8); g.drawImage(s, 240 - 88, 96 - 100); } },
  fade: { sky: [[0, '#241c34'], [.6, '#4c3c50'], [1, '#7c6058']], paint(p) { mHill(p, 112, 40, .012, 4, ['#1c1428', '#382c40', '#5c4850'], '#5c4850'); }, live(g, t) { for (let i = 0; i < 8; i++) { const s = mStele(.8, i > 4 ? '#6c6070' : '#9c94a8'), x = 44 + i * 56, y = 138 + (i & 1) * 6, a = i < 3 ? 1 : clamp(1.35 - (i - 2) * .22 + Math.sin(t * 1.2 + i) * .08); g.globalAlpha = a; g.drawImage(s, x - s.ox | 0, y - s.oy | 0); if (i > 2) for (let k = 0; k < 26; k++) { const u = (hash(k, i) + t * .16) % 1; g.globalAlpha = (1 - u) * .9; g.fillStyle = k & 1 ? '#c8bcc4' : '#8c7c88'; g.fillRect(x + (hash(k, i + 9) - .4) * 28 + u * 50 | 0, y - 8 - hash(k, i + 20) * 70 - u * 22 | 0, 2, 1); } } g.globalAlpha = 1; } },
  swallow: { sky: [[0, '#1c1028'], [.6, '#4c1c34'], [1, '#8c3430']], paint(p) { mCloud(p, 30, 128, 1.5, '#a04c40'); mCloud(p, 446, 128, 1.5, '#a04c40', -1); }, live(g, t) { glow(g, 240, 78, 80 + Math.sin(t * 5) * 5, '#ff8030', .7); const s = mSam(1, 'up', (t * 5 | 0) % 4, .5); g.drawImage(s, 240 - 88, 128 - 108); [['#ff7a3c', '#ffd070'], ['#30b8ac', '#c0fff0'], ['#d83c34', '#ffb090'], ['#9a5ce8', '#e4c8ff']].forEach(([c, h], i) => { const a = i * TAU / 4 + t * .7, x = 240 + Math.cos(a) * 128, y = 74 + Math.sin(a) * 40; glow(g, x, y, 28, c, .9); g.fillStyle = c; g.fillRect(x - 5 | 0, y - 7 | 0, 10, 12); g.fillStyle = h; g.fillRect(x - 3 | 0, y - 4 | 0, 6, 7); mFire(g, x, y - 4, 20, t + i); }); drift(g, 40, ['#ffb060', '#ff6c3c'], t, { up: 1, v: 3 }); } },
  egg: { sky: [[0, '#2c3050'], [.6, '#7c5c6c'], [1, '#d89c74']], paint(p) { mHill(p, 104, 44, .01, 9, ['#2c2440', '#5c4458', '#94685c'], '#94685c'); hall(p, 98, 134, 96, 1, { tile: '#4c3c50', trim: '#c08850', wall: '#6b3a3a', bh: 20, rh: 22 }); p.part(0).poly([0, 132, MW, 132, MW, MH, 0, MH], ramp('#6c4438'), .4); p.part(.5).blob([210, 138, 240, 128, 300, 128, 332, 138, 300, 146, 240, 146], ramp('#c8a058')); p.part(.5).blob([238, 134, 240, 96, 270, 66, 300, 96, 302, 134, 270, 142], ramp(['#b08860', '#d8b484', '#f4dcac', '#fff4d4', '#ffffff'])); }, live(g, t) { glow(g, 270, 104, 60 + Math.sin(t * 3) * 6, '#ffd070', .6); g.fillStyle = '#7c4c30'; for (const [x, y, w] of [[268, 82, 2], [270, 86, 5], [266, 90, 6], [270, 95, 6], [266, 100, 5], [269, 105, 3]]) g.fillRect(x, y, w, 2); drift(g, 26, ['#fff0b0'], t, { up: 1 }); } },
  river: { sky: [[0, '#26305c'], [.55, '#7c6480'], [1, '#e0a078']], paint(p) { mHill(p, 84, 46, .012, 12, ['#2c2848', '#54486c', '#846880'], '#846880'); for (let y = 92; y < MH; y++) for (let x = 0; x < MW; x++) setpx(p, x, y, dither(ramp(['#143050', '#205078', '#347ca0', '#6cb0c0', '#c8ecdc']), .3 + Math.sin(x * .06 + y * .9) * .16 + vnoise(x * .06, y * .3, 3) * .4, x, y)); for (const [x0, x1] of [[0, 92], [396, MW]]) p.part(0).blob([x0 - 20, 160, x0 - 10, 98, (x0 + x1) / 2, 90, x1, 100, x1 + 14, 160], ramp('#6c4c40')); for (let i = 0; i < 9; i++) { const x = 112 + i * 32, y = 120 + Math.sin(i * 1.7) * 4; p.part(.5).blob([x - 16, y + 3, x - 11, y - 6, x, y - 9, x + 11, y - 6, x + 16, y + 3, x, y + 6], ramp(i & 1 ? '#5c8450' : '#b08044')); p.decal(() => { for (let k = -8; k < 10; k += 5) p.seg(x + k, y - 7, x + k - 2, y + 3, '#2c3c30'); }); p.part(.5).disc(x + 18, y - 1, 4, ramp(i & 1 ? '#7ca468' : '#d0a464')); } }, live(g, t) { const i = (t * 9 | 0) % 6, x = 150 + (t * 26) % 220, a = mHorse(i); g.drawImage(a, x - 46 | 0, 116 - 78 + Math.sin(t * 5) * 1 | 0); for (let k = 0; k < 3; k++) { const s = mHorse((i + k * 2) % 6, 1); g.drawImage(s, 4 + k * 24 - 46, 100 - 78 + k * 3); } g.fillStyle = '#d8f4e8'; for (let k = 0; k < 22; k++) { const u = (hash(k, 4) + t * .05) % 1; g.globalAlpha = .7; g.fillRect(100 + u * 300 | 0, 98 + hash(k, 5) * 48 | 0, 7, 1); } g.globalAlpha = 1; } },
  fort: { sky: [[0, '#38508c'], [.6, '#b88890'], [1, '#ffd08c']], paint(p) { mHill(p, 92, 62, .009, 22, ['#34305c', '#645478', '#a07c84'], '#a07c84'); mHill(p, 126, 50, .013, 5, ['#28304c', '#445870', '#7c8478'], '#7c8478'); rampart(p, 60, 420, 96, 142, '#9088a0', 6, { moss: '#4c6c50' }); archway(p, 240, 142, 17, 34); hall(p, 240, 88, 92, 2, { tile: '#4c5578', trim: '#c9a25a', wall: '#6b3a3a', lit: .5, bh: 15, rh: 17, eave: 10 }); for (const x of [24, 452]) pine(p, x, 144, 58, '#38604c', x); p.part(0).poly([0, 142, MW, 142, MW, MH, 0, MH], ramp('#5c4c44'), .4); }, live(g, t) { const s = bannerSprite('#b3202c', 'crow', 18, 40); for (const x of [96, 156, 324, 384]) drawBanner(g, x, 62, s, t); drift(g, 20, ['#fff0c0', '#ffb070'], t, { x: 60 }); } },
  arrow: { sky: [[0, '#2c0c1c'], [.6, '#8c2828'], [1, '#e87040']], paint(p) { mHill(p, 100, 46, .012, 31, ['#240c18', '#481820', '#742c2c'], '#742c2c'); rampart(p, 200, MW + 20, 74, 146, '#5c3c4c', 4, {}); p.part(0).poly([0, 138, MW, 138, MW, MH, 0, MH], ramp('#2c1018'), .4); }, live(g, t) { g.fillStyle = '#1c0810'; for (let i = 0; i < 26; i++) { const u = (hash(i, 2) + t * .5) % 1, x = u * 330 - 10, y = 66 - Math.sin(u * 2.4) * 52 + hash(i, 5) * 40; g.save(); g.translate(x | 0, y | 0); g.rotate(-.7 + u * 1.7); g.fillRect(-9, 0, 18, 1); g.fillRect(-10, -1, 3, 3); g.restore(); } for (const x of [230, 312, 404, 462]) mFire(g, x, 76, 30, t + x); const s = mHorse(1, 1); g.drawImage(s, 300 - 46, 140 - 78); } },
  law: { sky: [[0, '#14383c'], [.6, '#2c6c64'], [1, '#c0a864']], paint(p) { hall(p, 240, 128, 190, 2, { tile: '#28504c', trim: '#d8a84a', wall: '#6b3a3a', lit: .7, bh: 24, rh: 25, eave: 18, base: 8, stairs: 1 }); for (const x of [34, 446]) pine(p, x, 142, 82, '#2c6450', x); p.part(0).poly([0, 128, MW, 128, MW, MH, 0, MH], ramp('#5c7060'), .4); }, live(g, t) { for (let i = 0; i < 5; i++) { const x = 64 + i * 88, y = 34 + Math.sin(t * 1.4 + i) * 5 + (i % 2) * 14; g.fillStyle = '#6c3c20'; g.fillRect(x - 21, y - 14, 3, 28); g.fillRect(x + 18, y - 14, 3, 28); g.fillStyle = '#f4e0b0'; g.fillRect(x - 18, y - 12, 36, 24); g.fillStyle = '#4c2c28'; for (let k = 0; k < 6; k++) for (let j = 0; j < 4; j++) if (hash(k, j, i) > .15) g.fillRect(x - 15 + k * 6, y - 9 + j * 5, 3, 3); } drift(g, 24, ['#ffc8da', '#fff0c0'], t); } },
  school: { sky: [[0, '#3c2c28'], [.7, '#8c5c3c'], [1, '#d8a060']], paint(p) { for (let x = 0; x < MW; x += 60) { p.part(.4).poly([x, 0, x + 9, 0, x + 9, 118, x, 118], ramp('#8c2c28'), a => .5 + (x + 4 - a) * .05); p.part(0).poly([x + 14, 20, x + 55, 20, x + 55, 84, x + 14, 84], ramp('#e8c888'), .6); for (let k = 0; k < 4; k++) p.seg(x + 14 + k * 13, 20, x + 14 + k * 13, 84, '#8c5c34'); for (let k = 0; k < 4; k++) p.seg(x + 14, 24 + k * 19, x + 55, 24 + k * 19, '#8c5c34'); } p.part(0).poly([0, 116, MW, 116, MW, MH, 0, MH], ramp('#7c4828'), (x, y) => .3 + (y % 9) * .03); const man = (x, y, k, c, h) => { p.part(.5).blob([x - 13 * k, y, x - 10 * k, y - 18 * k, x, y - 24 * k, x + 10 * k, y - 18 * k, x + 13 * k, y], ramp(c)); p.part(.5).disc(x, y - 29 * k, 6.4 * k, ramp('#e8b48c')); p.part(.4).blob([x - 7 * k, y - 30 * k, x - 4 * k, y - 38 * k, x + 4 * k, y - 38 * k, x + 7 * k, y - 30 * k], ramp(h)); }; man(240, 124, 1.5, '#b8902c', '#241420'); p.part(.5).poly([206, 116, 274, 116, 278, 126, 202, 126], ramp('#6c3420'), .5); for (const [x, c] of [[64, '#3c6c94'], [116, '#8c3c3c'], [168, '#4c7c54'], [312, '#8c3c3c'], [364, '#3c6c94'], [416, '#7c5494']]) { man(x, 146, 1.1, c, '#1c1420'); } }, live(g, t) { drift(g, 26, ['#fff0c0'], t, { up: 1, a: .6 }); g.fillStyle = '#f8ecc8'; g.fillRect(222, 110, 36, 7); g.fillStyle = '#4c2c28'; for (let k = 0; k < (t * 4 | 0) % 9; k++) g.fillRect(225 + k * 4, 112, 2, 3); } },
  march: { sky: [[0, '#5c1c28'], [.5, '#c04c34'], [1, '#ffb458']], paint(p) { mHill(p, 102, 40, .008, 44, ['#481c2c', '#7c3438', '#b85c44'], '#b85c44'); for (let y = 100; y < MH; y++) for (let x = 0; x < MW; x++) setpx(p, x, y, dither(ramp(['#4c1c20', '#7c3428', '#a85834', '#d08848', '#f0bc6c']), .4 + vnoise(x * .05, y * .2, 6) * .4 - (y - 100) * .003, x, y)); }, live(g, t) { const i = t * 10 | 0; for (let r = 0; r < 2; r++) for (let k = 0; k < 7; k++) { const x = ((k * 84 + r * 42 + t * (34 + r * 10)) % 590) - 50, s = mHorse((i + k * 2 + r) % 6, !r); g.drawImage(s, x - 46 | 0, 118 + r * 26 - 78); } for (let k = 0; k < 40; k++) { const u = (hash(k, 3) + t * .4) % 1; g.globalAlpha = (1 - u) * .5; g.fillStyle = '#f4cc8c'; g.fillRect(hash(k, 6) * MW - u * 40 | 0, 146 - u * 22 | 0, 4, 2); } g.globalAlpha = 1; } },
  bowl: { sky: [[0, '#1c1420'], [1, '#4c3428']], paint(p) { stone(p, 0, MW, 0, 60, '#54444c', 11, 3); p.part(0).poly([0, 118, MW, 112, MW, MH, 0, MH], ramp('#5c4030'), .35); for (let i = 0; i < 50; i++) p.part(0).disc(hash(i, 1) * MW, 116 + hash(i, 2) * 32, 2 + hash(i, 3) * 4, ramp('#7c5c44')); const r = ramp(['#1c3c34', '#34685a', '#58947c', '#98c8a4', '#e4f4cc']); p.part(.5).disc(240, 84, 62, r); p.part(.5).disc(240, 84, 47, ramp(['#24483c', '#3c7460', '#68a488', '#a8d4ac', '#ecf8d4']), .06); p.part(.4).disc(240, 84, 42, ramp(['#1c3c34', '#2c5c4c', '#447c66', '#70a888', '#b0dcb4']), -.02); }, live(g, t) { glow(g, 240, 84, 92 + Math.sin(t * 2) * 6, '#ffd070', .35); g.fillStyle = '#ffe8a0'; for (let k = 0; k < 4; k++) for (let j = 0; j < 4; j++) { g.globalAlpha = .65 + .35 * Math.sin(t * 2 + k + j * 2); const x = 212 + k * 15, y = 58 + j * 14; g.fillRect(x, y + 2, 10, 1); g.fillRect(x + 4, y, 1, 10); if (hash(k, j) > .4) g.fillRect(x + 1, y + 6, 8, 1); if (hash(k, j, 2) > .5) { g.fillRect(x, y + 2, 1, 7); g.fillRect(x + 9, y + 2, 1, 7); } else g.fillRect(x + 2, y + 9, 7, 1); } g.globalAlpha = 1; drift(g, 22, ['#ffe8b0'], t, { up: 1 }); } },
  stele: { sky: [[0, '#1c1c48'], [.6, '#54407c'], [1, '#c07c84']], paint(p) { mHill(p, 110, 50, .01, 18, ['#1c1838', '#3c3058', '#6c4c70'], '#6c4c70'); p.part(0).disc(392, 34, 17, ramp(['#d8c8b0', '#ece0c8', '#fff8e4', '#ffffff', '#ffffff'])); stone(p, 60, 190, 102, 138, '#746c8c', 9, 8); stone(p, 78, 172, 78, 102, '#847ca0', 9, 5); stone(p, 96, 154, 58, 78, '#948cb0', 9, 6); p.part(0).poly([0, 136, MW, 136, MW, MH, 0, MH], ramp('#34304c'), .4); }, live(g, t) { const s = mStele(1.32, '#a49cb8'); g.drawImage(s, 282 - s.ox | 0, 144 - s.oy | 0); for (let i = 0; i < 40; i++) { const a = Math.sin(t * 2 - i * .3); if (a > .5) { g.globalAlpha = (a - .5) * 1.6; g.fillStyle = '#ffe48c'; g.fillRect(270 + (i % 4) * 5, 28 + (i / 4 | 0) * 9, 3, 4); } } g.globalAlpha = 1; g.fillStyle = '#e8dcf4'; g.fillRect(318, 124, 8, 18); g.fillStyle = '#f4d0b0'; g.fillRect(319, 118, 6, 6); g.fillStyle = '#f0bc40'; g.fillRect(318, 116, 8, 3); drift(g, 20, ['#ffffff'], t, { a: .5 }); } },
  fallen: { sky: [[0, '#180818'], [.5, '#6c1820'], [1, '#f07030']], paint(p) { hall(p, 130, 112, 110, 2, { tile: '#28141c', trim: '#5c2c28', wall: '#2c1018', bh: 18, rh: 20 }); hall(p, 352, 108, 130, 2, { tile: '#28141c', trim: '#5c2c28', wall: '#2c1018', bh: 20, rh: 22 }); rampart(p, 0, 196, 106, MH, '#40242c', 7, {}); rampart(p, 286, MW, 106, MH, '#40242c', 8, {}); for (let i = 0; i < 26; i++) p.part(0).disc(196 + i * 3.6, 146 - hash(i, 3) * 12, 5, ramp('#40242c')); }, live(g, t) { for (const [x, y, s] of [[96, 78, 50], [160, 66, 40], [320, 70, 54], [390, 60, 46], [240, 142, 34], [30, 106, 28], [450, 106, 30]]) mFire(g, x, y, s, t + x); drift(g, 60, ['#ffb060', '#ff6c3c'], t, { up: 1, v: 4 }); } },
  moss: { sky: [[0, '#5c7c8c'], [.6, '#a4b094'], [1, '#e8d8a0']], paint(p) { mHill(p, 100, 44, .01, 27, ['#3c5450', '#647c60', '#98a478'], '#98a478'); p.part(0).poly([0, 126, MW, 122, MW, MH, 0, MH], ramp('#6c8448'), .4); for (const [x, s, q] of [[52, 84, 3], [430, 96, 5], [380, 60, 8]]) tree(p, x, 140, s, '#5c8448', q); }, live(g, t) { const s = mStele(1.3, '#8c8c80'); g.drawImage(s, 236 - s.ox | 0, 144 - s.oy | 0); for (let i = 0; i < 90; i++) { const x = 220 + hash(i, 1) * 34, y = 20 + hash(i, 2) ** .7 * 118; if (hash(i, 4) > .3) { g.fillStyle = ['#3c6434', '#5c8c44', '#88b058'][i % 3]; g.fillRect(x + Math.sin(t + i) * .8 | 0, y | 0, 5, 3); } } g.fillStyle = '#e8e0d0'; g.fillRect(282, 116, 11, 24); g.fillStyle = '#e8b48c'; g.fillRect(283, 107, 9, 9); g.fillStyle = '#4c3828'; g.fillRect(279, 104, 17, 4); g.fillRect(283, 100, 9, 5); g.fillStyle = '#e8b48c'; g.fillRect(272, 114, 12, 4); glow(g, 268, 112, 26 + Math.sin(t * 6) * 2, '#ffd070', .8); drift(g, 18, ['#c8e088', '#fff4b0'], t); } },
  wish: { sky: [[0, '#1c1230'], [1, '#3c2444']], paint(p) { for (let y = 0; y < 116; y++) for (let x = 0; x < MW; x++) if ((x % 70) < 6) setpx(p, x, y, C('#4c1c28')); p.part(0).poly([300, 14, 404, 14, 404, 88, 300, 88], '#f4a850'); p.part(0).disc(352, 58, 25, ramp(['#ffc860', '#ffe08c', '#fff0b8', '#fffbe0', '#ffffff'])); for (let k = 0; k < 9; k++) p.seg(300 + k * 13, 14, 300 + k * 13, 88, '#5c2c28'); for (let k = 0; k < 7; k++) p.seg(300, 14 + k * 12, 404, 14 + k * 12, '#5c2c28'); p.part(0).poly([0, 114, MW, 114, MW, MH, 0, MH], ramp('#2c1828'), .4); p.part(0).poly([250, 114, 330, 114, 250, 150, 90, 150], C('#a86440')); p.part(.5).poly([52, 104, 214, 104, 214, 134, 52, 134], ramp('#6c3428')); p.part(.5).blob([64, 104, 90, 92, 160, 90, 208, 102, 206, 114, 64, 114], ramp('#7440b4')); }, live(g, t) { const k = kingSpr(); g.drawImage(k, 62, 38); g.globalAlpha = .3 + .1 * Math.sin(t * 1.5); g.fillStyle = '#ffc870'; for (let i = 0; i < 74; i += 2) g.fillRect(300 - i * 2.4 | 0, 40 + i, 60, 1); g.globalAlpha = 1; const s = mSam(4, 'idle', 0, .13); g.drawImage(s, 352 - 88, 70 - 108); drift(g, 22, ['#ffe8b0'], t, { up: 1, a: .7 }); } },
  dawn: { sky: [[0, '#3c5ca8'], [.45, '#e08c84'], [1, '#ffe49c']], paint(p) { p.part(0).disc(330, 74, 38, ramp(['#ffb850', '#ffd070', '#ffe494', '#fff4c0', '#ffffff']), .1); mHill(p, 116, 44, .009, 33, ['#4c4070', '#84648c', '#c4909c'], '#c4909c'); p.part(0).poly([0, 130, MW, 126, MW, MH, 0, MH], ramp('#7c8c54'), .5); tree(p, 440, 142, 66, '#e87c6c', 4); }, live(g, t) { for (let i = 0; i < 5; i++) { const s = mStele(.5 + i * .12, '#b0a4b4'), x = 36 + i * 46; g.drawImage(s, x - s.ox | 0, 136 + i * 2 - s.oy | 0); g.globalAlpha = .5 + .5 * Math.sin(t * 2 + i); g.fillStyle = '#ffe48c'; for (let k = 0; k < 6; k++) g.fillRect(x - 3 + (k % 2) * 4, 100 - i * 8 + k * 5, 2, 3); g.globalAlpha = 1; } const s = mSam(4, 'fly', (t * 7 | 0) % 8, .2); glow(g, 330, 74, 80, '#ffd870', .5); g.drawImage(s, 330 - 88, 82 - 108 + Math.sin(t) * 2 | 0); drift(g, 30, ['#ffffff', '#ffd0c0'], t, { up: 1 }); } },
};
const muralBase = k => sprite('mural.' + k, () => { const M = MURALS[k], p = bg(MW, MH); paintSky(p, M.sky, MH); M.paint(p); return p.toCanvas(null); });
/* 벽의 갈라짐과 벗겨진 안료 */
const muralWear = () => sprite('mural.wear', () => { const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = MW; c.height = MH; for (let i = 0; i < 9; i++) { let x = hash(i, 1) * MW, y = hash(i, 2) * MH; const a = hash(i, 3) * TAU; g.fillStyle = 'rgba(20,8,16,.5)'; for (let k = 0; k < 34; k++) { g.fillRect(x | 0, y | 0, 1, 1); x += Math.cos(a + (hash(k, i) - .5) * 2.4) * 1.5; y += Math.sin(a + (hash(k, i) - .5) * 2.4) * 1.5; } } for (let y = 0; y < MH; y += 2) for (let x = 0; x < MW; x += 2) { const v = fbm(x * .03, y * .05, 71); if (v > .69) { g.fillStyle = `rgba(214,184,150,${(v - .69) * 1.6})`; g.fillRect(x, y, 2, 2); } } for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(12,4,12,${.02 + i * .012})`; g.strokeStyle = g.fillStyle; g.strokeRect(25.5 - i, 25.5 - i, MW - 51 + i * 2, MH - 51 + i * 2); } return c; });
function drawMural(g, k, t) { const M = MURALS[k]; if (!M) return; g.imageSmoothingEnabled = false; g.globalAlpha = 1; g.drawImage(muralBase(k), 0, 0); M.live(g, t); g.globalAlpha = 1; g.drawImage(muralWear(), 0, 0); }

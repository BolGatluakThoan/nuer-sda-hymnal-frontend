const combiningMarks = new Set([0x0308, 0x0331, 0x0332]);

function replacePdfDigit(text, digit, replacement) {
  const pattern = new RegExp(`(?<!\\p{L})(${digit}+)(?=\\p{L})|(\\p{L})(${digit}+)(?=\\p{L}|[\\s\\p{P}]|$)`, "gu");
  return text.replace(pattern, (_, leadingRun, previous, run) => leadingRun
    ? replacement.repeat(leadingRun.length)
    : previous + replacement.repeat(run.length));
}

const additionalPdfCorrections = [
  {
    signature: "Yecu c[v Ben[df Thi;k",
    before: "Yecu cŋɛ Benŋdf Thi;k",
    after: "Yecu cäŋ Benädɛ Thia̲k",
  },
  {
    signature: "Jfn Cf X[ Moc Dit",
    before: "Jfn Cf ŋŋ Moc Dit",
    after: "Jɛn Cɛ ɣä Moc Dit",
  },
  {
    signature: `B2 ksn j1k kf gu;;th ruqnwaav gek[
yi11r in busy nhial, gu;;th in b2 jiath
lsac kffliw thuqk th2n. C[v in w;;
cuqv thok r\\\\k Dha-ysn gu;;th in caa
thukf lfp, k[ baa jfn thuqk teek[ xsaa.`,
    before: `B2 ksn j1k kf gu;;th ruqnwaav gek[
yi11r in busy nhial, gu;;th in b2 jiath
lsac kffliw thuqk th2n. C[v in w;;
cuqv thok r\\\\k Dha-ysn gu;;th in caa
thukf lfp, k[ baa jfn thuqk teek[ xsaa.`,
    after: `Bi̲ kɔn jëk kɛ gua̲a̲th ruɔ̲nwaaŋ gekä
yiëër in buɔy nhial, gua̲a̲th in bi̲ jiath
lɔac kɛɛliw thuɔ̲k thi̲n. Cäŋ in wa̲a̲
cuɔ̲ŋ thok rɛ̈ɛ̈k Dha-yɔn gua̲a̲th in caa
thukɛ lɛp, kä baa jɛn thuɔ̲k teekä ɣɔaa.`,
  },
  {
    signature: `(Bë kɔn ja̲k kɛ runwav) (bë l;r
malf). (Ban nyuur thok yia̲a̲r
teekŋ) t\\thlɔaac mi̲ /caa dee luŋɛ
kɛ lŋr. (Biŋ ɛ;c kɛ gu;th
ruqnwaav) (bë ɛ;ckf gu;th
ruqnwaav) (t\\thlɔaac mi̲ dëët) (bë
kɔn ja̲k kɛ runwav) rfy r\\\\k in te̲e̲
(guŋth vuaan)`,
    before: `(Bë kɔn ja̲k kɛ runwav) (bë l;r
malf). (Ban nyuur thok yia̲a̲r
teekŋ) t\\thlɔaac mi̲ /caa dee luŋɛ
kɛ lŋr. (Biŋ ɛ;c kɛ gu;th
ruqnwaav) (bë ɛ;ckf gu;th
ruqnwaav) (t\\thlɔaac mi̲ dëët) (bë
kɔn ja̲k kɛ runwav) rfy r\\\\k in te̲e̲
(guŋth vuaan)`,
    after: `(Bi̲ kɔn Jëk kɛ runwaŋ) (bi̲ la̲r
malɛ). (Ban nyuur thok yia̲a̲r
teekä) tɛ̈thlɔaac mi̲ /caa dee luŋɛ
kɛ lŋr. (Biŋ ɛa̲c kɛ gua̲th
ruɔ̲nwaaŋ) (bi̲ ɛa̲ckɛ gua̲th
ruɔ̲nwaaŋ) (tɛ̈thlɔaac mi̲ dëët) (bi̲
kɔn Jëk kɛ runwaŋ) rɛy rɛ̈ɛ̈k in te̲e̲
(guŋth ŋuaan)`,
  },
  {
    signature: `(B2 ksn j1k kf runwav) (b2 l;r
malf). (Ban nyuur thok yi11r
teek[) t\\thlsaac m2 /caa dee lu[v
kf l[r. (Bi[ v;c kf gu;th
ruqnwaav) (b2 v;ckf gu;th
ruqnwaav) (t\\thlsaac m2 d22t) (b2
ksn j1k kf runwav) rfy r\\\\k in t33
(gu[th vuaan)`,
    before: `(B2 ksn j1k kf runwav) (b2 l;r
malf). (Ban nyuur thok yi11r
teek[) t\\thlsaac m2 /caa dee lu[v
kf l[r. (Bi[ v;c kf gu;th
ruqnwaav) (b2 v;ckf gu;th
ruqnwaav) (t\\thlsaac m2 d22t) (b2
ksn j1k kf runwav) rfy r\\\\k in t33
(gu[th vuaan)`,
    after: `(Bi̲ kɔn Jëk kɛ runwaŋ) (bi̲ la̲r
malɛ). (Ban nyuur thok yiëër
teekä) tɛ̈thlɔaac mi̲ /caa dee luäŋ
kɛ lär. (Biä ŋa̲c kɛ gua̲th
ruɔ̲nwaaŋ) (bi̲ ŋa̲ckɛ gua̲th
ruɔ̲nwaaŋ) (tɛ̈thlɔaac mi̲ di̲i̲t) (bi̲
kɔn Jëk kɛ runwaŋ) rɛy rɛ̈ɛ̈k in te̲e̲
(guäth ŋuaan)`,
  },
  {
    signature: `Cf x;;ck[ diaal k;n a we n2 k[ c[v
in busy, Jfn cf x[ moc dit; f dit m2
g[[y naath. F dit m2 g[[y naath fn
min b[ kft k[ b2 t\\th lsac kiet
rfyd[, Jfn cf x[ moc dit; f dit m2
g[[y naath.`,
    before: `Cf x;;ckŋ diaal k;n a we në kŋ cŋɛ
in buɔy, Jfn cf ŋŋ moc dit; f dit më
gŋŋy naath. F dit më gŋŋy naath fn
min bŋ kft kŋ bë t\\th lɔac kiet
rfydŋ, Jfn cf ŋŋ moc dit; f dit më
gŋŋy naath.`,
    after: `Cɛ ɣa̲a̲ckä diaal ka̲n a we ni̲ kä cäŋ
in buɔy, Jɛn cɛ ɣä moc dit; ɛ dit mi̲
gääy naath. Ɛ dit mi̲ gääy naath ɛn
min bä kɛt kä bi̲ tɛ̈th lɔac kiet
rɛydä, Jɛn cɛ ɣä moc dit; ɛ dit mi̲
gääy naath.`,
  },
  {
    signature: `(Jfn cf x[ moc dit) (b[ kiet kf jf)
(Jfn cf x[ lony) (k[ duer kfnf diw)
(Liakf Ci]tdf) (fn Ku[[r[) (kf dit`,
    before: `(Jfn cf ŋŋ moc dit) (bŋ kiet kf jf)
(Jfn cf ŋŋ lony) (kŋ duer kfnf diw)
(Liakf Ciɛtdf) (fn Kuŋŋrŋ) (kf dit
më gŋŋy naath) (f duɛdŋ p;ny.)`,
    after: `(Jɛn cɛ ɣä moc dit) (bä kiet kɛ jɛ)
(Jɛn cɛ ɣä lony) (kä duer kɛnɛ diw)
(Liakɛ Ciötdɛ) (ɛn Kuäärä) (kɛ dit
mi̲ gääy naath) (ɛ duŋdä pa̲ny.)`,
  },
  {
    signature: "Kf ŋɛɛ caa ŋŋ kŋn /cŋn bë lf lëw /cë",
    before: `Kf ŋɛɛ caa ŋŋ kŋn /cŋn bë lf lëw /cë
kɔn bëlf dŋk piny, Jfn cf ŋŋ moc
dit; f dit më gŋŋy naath. Kfn nën
tqtq rfy muqqn in gɔaa bë kɔn kft në
diit, Jfn cf ŋŋ moc dit; f dit më
gŋŋy naath.`,
    after: `Kɛ ɣöö caa ɣä kän /cän bi̲ lɛ li̲w /ci̲
kɔn bi̲lɛ däk piny, Jɛn cɛ ɣä moc
dit; ɛ dit mi̲ gääy naath. Kɛn ni̲n
tɔ̲tɔ̲ rɛy muɔ̲ɔ̲n in gɔaa bi̲ kɔn kɛt ni̲
diit, Jɛn cɛ ɣä moc dit; ɛ dit mi̲
gääy naath.`,
  },
  {
    signature: "Kɛ ɣöö caa ɣä kän /cän bi̲ lɛ li̲w /ci̲",
    before: `Kɛ ɣöö caa ɣä kän /cän bi̲ lɛ li̲w /ci̲
kɔn bi̲lɛ däk piny, Jɛn cɛ ɣä moc
dit; ɛ dit mi̲ gääy naath. Kɛn ni̲n
tɔ̱tɔ̱ rɛy muɔ̱ɔ̱n in gɔaa bi̲ kɔn kɛt ni̲
diit, Jɛn cɛ ɣä moc dit; ɛ dit mi̲
gääy naath.`,
    after: `Kɛ ɣöö caa ɣä kän /cän bi̲ lɛ li̲w /ci̲
kɔn bi̲lɛ däk piny, Jɛn cɛ ɣä moc
dit; ɛ dit mi̲ gääy naath. Kɛn ni̲n
tɔ̲tɔ̲ rɛy muɔ̲ɔ̲n in gɔaa bi̲ kɔn kɛt ni̲
diit, Jɛn cɛ ɣä moc dit; ɛ dit mi̲
gääy naath.`,
  },
  {
    signature: "L;t Kusth votdf d2t, g==rf v11r t2",
    before: `L;t Kuɔth votdf dët, g==rf ɛa̲a̲r të
vuan, kf ŋɛɛ nfy tin te̲e̲ thën tŋŋmf
kuiykf, palnf kf ŋɛɛ dee Kuoth
ɛa̲a̲r kakŋ rep, fn Yecu cë cŋɛ
Benŋdf cop.`,
    after: `La̲t Kuɔth ŋotdɛ di̲t, go̲o̲rɛ ŋa̲a̲r ti̲
ŋuan, kɛ ɣöö nɛy tin te̲e̲ thi̲n täämɛ
kuiykɛ, palnɛ kɛ ɣöö dee Kuoth
ŋëër kakä rep, ɛn Yecu ci̲ cäŋ
Benädɛ cop.`,
  },
  {
    signature: "Yecu bf ben; bf luny jsk f nysk",
    before: `Yecu bf ben; bf luny jɔk f nyɔk
fn Yecu, Jfn bf dhil ben. (Bf
puqth ben nɛɛv nfy tin cif ɛŋth,
nfy tin cë Jf ɛŋth a gɔaa.)`,
    after: `Yecu bɛ ben; bɛ luny jɔk ɛ nyɔk
ɛn Yecu, Jɛn bɛ dhil ben. (Bɛ
puɔ̱th ben nööŋ nɛy tin ciɛ ŋäth,
nɛy tin ci̲ Jɛ ŋäth a gɔaa.)`,
  },
  {
    signature: "Cf thi;k b2 w[v nath diaal f",
    before: `Cf thi;k bë wŋɛ nath diaal f
nfn, bf puqthdf nɛv nfy tin cë
Jf lŋtëkŋ a gɔaa.`,
    after: `Cɛ thia̲k bi̲ wäŋ nath diaal ɛ
nɛn, bɛ puɔ̱thdɛ nɛŋ nɛy tin ci̲
Jɛ läti̲kä a gɔaa.`,
  },
  {
    signature: "F nysk, b2 w[v nath diaal f",
    before: `F nyɔk, bë wŋɛ nath diaal f
nfn, bf puqthdf nɛv nfy tin cë
Jf ɛŋth a gɔaa tin cë Jf lŋtëkŋ.`,
    after: `Ɛ nyɔk, bi̲ wäŋ nath diaal ɛ
nɛn, bɛ puɔ̱thdɛ nöŋ nɛy tin ci̲
Jɛ ŋäth a gɔaa tin ci̲ Jɛ läti̲kä.`,
  },
  {
    signature: "Fn t[[mf t22 rfy Kusth, k[ 2 ruun b2",
    before: `Fn tŋŋmf tëë rfy Kuɔth, kŋ 2 ruun bë
jiffn kɔr Kuɔth bë we kŋ jiŋŋk. here
bendf fn Yecu bf jë jek winëth? Fn
Yecu cë cŋɛ Benŋdf thi;k.`,
    after: `Ɛn täämɛ ti̲i̲ rɛy Kuɔth, kä i̲ ruun bi̲
jiɛɛn kɔr Kuɔth bi̲ we kä jiääk.
bendɛ ɛn Yecu bɛ ji̲ jek wini̲th? Ɛn
Yecu ci̲ cäŋ Benädɛ thia̲k.`,
  },
  {
    signature: `Fn t[[mf t22 rfy Kusth, k[ 2 ruun b2
jiffn ksr Kusth b2 we k[ ji[[k. here
bendf fn Yecu bf j2 jek win2th? Fn
Yecu c2 c[v Ben[df thi;k.`,
    before: `Fn t[[mf t22 rfy Kusth, k[ 2 ruun b2
jiffn ksr Kusth b2 we k[ ji[[k. here
bendf fn Yecu bf j2 jek win2th? Fn
Yecu c2 c[v Ben[df thi;k.`,
    after: `Ɛn täämɛ ti̲i̲ rɛy Kuɔth, kä i̲ ruun bi̲
jiɛɛn kɔr Kuɔth bi̲ we kä jiääk.
bendɛ ɛn Yecu bɛ ji̲ jek wini̲th? Ɛn
Yecu ci̲ cäŋ Benädɛ thia̲k.`,
  },
  {
    signature: "A laik t33 kf Kuoth kf c[v fmf, b2",
    before: `A laik te̲e̲ kf Kuoth kf cŋɛ fmf, bë
ŋŋn a lŋŋt Kuɔth më duɛdf p;ny.
/Cŋn bë we kŋ ŋɔwmŋnë pek teekŋ.
Fn Yecu cë cŋɛ Benŋdf cop.`,
    after: `A liak te̲e̲ kɛ Kuoth kɛ cäŋ ɛmɛ, bi̲
ɣän a läät Kuɔth mi̲ duŋdɛ pa̲ny.
/Cän bi̲ we kä ɣɔwmäni̲ pek teekä.
Ɛn Yecu ci̲ cäŋ Benädɛ cop.`,
  },
  {
    signature: `A laik t33 kf Kuoth kf c[v fmf, b2
x[n a l[[t Kusth m2 duvdf p;ny.
/C[n b2 we k[ xswm[n2 pek teek[.
Fn Yecu c2 c[v Ben[df cop.`,
    before: `A laik t33 kf Kuoth kf c[v fmf, b2
x[n a l[[t Kusth m2 duvdf p;ny.
/C[n b2 we k[ xswm[n2 pek teek[.
Fn Yecu c2 c[v Ben[df cop.`,
    after: `A liak te̲e̲ kɛ Kuoth kɛ cäŋ ɛmɛ, bi̲
ɣän a läät Kuɔth mi̲ duŋdɛ pa̲ny.
/Cän bi̲ we kä ɣɔwmäni̲ pek teekä.
Ɛn Yecu ci̲ cäŋ Benädɛ cop.`,
  },
];

function whitespaceFlexiblePattern(text) {
  const escapedParts = text.normalize("NFC").trim().split(/\s+/u)
    .map((part) => part.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&"));
  return new RegExp(escapedParts.join("\\s+"), "u");
}

const newPdfFontGlyphs = new Map([
  ["f", "ɛ"],
  ["F", "Ɛ"],
  ["x", "ɣ"],
  ["X", "\uE000"],
  ["[", "ä"],
  ["]", "ö"],
  ["2", "i\u0332"],
  ["1", "ë"],
  ["=", "o\u0332"],
  ["s", "ɔ"],
  ["q", "ɔ\u0332"],
  ["v", "ŋ"],
  ["\\", "ɛ\u0308"],
]);

function decodeNewPdfFontText(text) {
  return Array.from(text, (character) => newPdfFontGlyphs.get(character) ?? character).join("")
    .replace(/(?<=\p{L});+(?=\p{L})/gu, (sequence) => "a\u0332".repeat(sequence.length))
    .replace(/(?<![\p{L}\p{M}])o(?![\p{L}\p{M}])/gu, "ö");
}

function applyAdditionalPdfCorrections(input, corrected) {
  for (const { signature, before, after } of additionalPdfCorrections) {
    const beforePattern = whitespaceFlexiblePattern(before);
    if (!whitespaceFlexiblePattern(signature).test(input) && !beforePattern.test(input)) continue;
    corrected = corrected.replace(beforePattern, () => after);
  }
  return corrected;
}

function applyLearnedNewPdfCorrections(text) {
  return text
    .replace(/(?<!\p{L})Jfn(\s+)cf(\s+)ŋŋ(\s+)moc(\s+)dit(?!\p{L})/gu,
      (_, first, second, third, fourth) => `Jɛn${first}cɛ${second}ɣä${third}moc${fourth}dit`)
    .replace(/(?<!\p{L})Jfn(\s+)Cf(\s+)ŋŋ(\s+)Moc(\s+)Dit(?!\p{L})/gu,
      (_, first, second, third, fourth) => `Jɛn${first}Cɛ${second}Ɣä${third}Moc${fourth}Dit`)
    .replace(/(?<!\p{L})F(\s+)dit(\s+)më(\s+)gŋŋy(\s+)naath(?!\p{L})/gu,
      (_, first, second, third, fourth) => `Ɛ${first}dit${second}mi̲${third}gääy${fourth}naath`)
    .replace(/(?<!\p{L})f(\s+)dit(\s+)më(\s+)gŋŋy(\s+)naath(?!\p{L})/gu,
      (_, first, second, third, fourth) => `ɛ${first}dit${second}mi̲${third}gääy${fourth}naath`)
    .replace(/(?<!\p{L})gŋŋy(?!\p{L})/gu, "gääy")
    .replace(/(?<!\p{L})g\[\[y(?!\p{L})/gu, "gääy")
    .replace(/(?<!\p{L})Kf(?!\p{L})/gu, "Kɛ")
    .replace(/(?<!\p{L})kf(?!\p{L})/gu, "kɛ")
    .replace(/(?<!\p{L})kŋ(?!\p{L})/gu, "kä")
    .replace(/(?<!\p{L})k\[(?!\p{L})/gu, "kä")
    .replace(/(?<!\p{L})bŋ(?!\p{L})/gu, "bä")
    .replace(/(?<!\p{L})b\[(?!\p{L})/gu, "bä")
    .replace(/(?<!\p{L})kft(?!\p{L})/gu, "kɛt")
    .replace(/(?<!\p{L})kfnf(?!\p{L})/gu, "kɛnɛ")
    .replace(/(?<!\p{L})Jf(?!\p{L})/gu, "Jɛ")
    .replace(/(?<!\p{L})jf(?!\p{L})/gu, "jɛ")
    .replace(/(?<!\p{L})fn(?!\p{L})/gu, "ɛn")
    .replace(/(?<!\p{L})f(?!\p{L})/gu, "ɛ")
    .replace(/(?<!\p{L})F(?!\p{L})/gu, "Ɛ")
    .replace(/(?<!\p{L})më(?!\p{L})/gu, "mi̲")
    .replace(/(?<!\p{L})m2(?!\p{L})/gu, "mi̲")
    .replace(/(?<!\p{L})Ciɛtdf(?!\p{L})/gu, "Ciötdɛ")
    .replace(/(?<!\p{L})Ci\]tdf(?!\p{L})/gu, "Ciötdɛ")
    .replace(/(?<!\p{L})Kuŋŋrŋ(?!\p{L})/gu, "Kuäärä")
    .replace(/(?<!\p{L})Ku\[\[r\[(?!\p{L})/gu, "Kuäärä")
    .replace(/(?<!\p{L})duɛdŋ(?!\p{L})/gu, "duŋdä")
    .replace(/(?<!\p{L})duvd\[(?!\p{L})/gu, "duŋdä")
    .replace(/(?<!\p{L})p;ny(?!\p{L})/gu, "pa̲ny")
    .replace(/(?<!\p{L})Buɔyf(?!\p{L})/gu, "Buɔyɛ")
    .replace(/(?<!\p{L})duqqp(?!\p{L})/gu, "duɔ\u0332ɔ\u0332p")
    .replace(/(?<!\p{L})jŋŋl(?!\p{L})/gu, "jääl")
    .replace(/(?<!\p{L})kɔnf(?!\p{L})/gu, "kɔnɛ")
    .replace(/(?<!\p{L})r==l(?!\p{L})/gu, "ro\u0332o\u0332l")
    .replace(/(?<!\p{L})ŋŋn(?!\p{L})/gu, "ɣän")
    .replace(/(?<!\p{L})cŋ(?=\s+Jɛ)(?!\p{L})/gu, "cä")
    .replace(/(?<!\p{L})nɛv(\s+)puɔny(?!\p{L})/gu, (_, space) => `nöŋ${space}puɔny`)
    .replace(/(?:B2 Kɔn J1k|Bë Kɔn Ja\u0332k) kɛ Ruqnwaav/gu, "Bi\u0332 Kɔn Jëk kɛ Ruɔ\u0332nwaaŋ");
}

export function correctNuerText(text, profile = "old") {
  if (typeof text !== "string" || !text) return text || "";
  if (profile !== "old" && profile !== "new") {
    throw new RangeError(`Unknown Nuer correction profile: ${profile}`);
  }
  if (profile === "new") {
    const literalCorrection = additionalPdfCorrections.find(({ before }) =>
      new RegExp(`^\\s*${whitespaceFlexiblePattern(before).source}\\s*$`, "u").test(text));
    if (literalCorrection) return literalCorrection.after;
  }
  const source = profile === "new"
    ? decodeNewPdfFontText(applyLearnedNewPdfCorrections(text))
    : text;
  let corrected = source.normalize("NFC")
    .replace(/\u034F/g, "")
    .replace(/(?<!\p{L})(?:In,|Inɔ)(?=$|[\s\p{P}])/gu, "Inɔ")
    .replace(/(?<!\p{L})(?:yɛk|y\]k|yɔ\u0331k)(?=$|[\s\p{P}])/gu, "yɔ\u0331k")
    .replace(/(?<!\p{L})(?:yɛc|y\]c|yɔ\u0331c)(?=$|[\s\p{P}])/gu, "yɔ\u0331c")
    .replace(/(?<!\p{L})(?:Cäxlɛŋä|C`xl\]x`|C1xl\]x`)(?=$|[\s\p{P}])/gu, "Cäŋlɔ\u0331ŋä")
    .replace(/(?<!\p{L})(?:kɛkiɛn|k\]kivn)(?=$|[\s\p{P}])/gu, "kɔ\u0331kiɛn")
    .replace(/(?<!\p{L})(?:g\]r|gɔ\u0331r|gɛr)(?!\p{L})/gu, "gɛr")
    .replace(/(?<!\p{L})(?:εl\]η|εlɛη|εlɔ\u0331η)(?!\p{L})/gu, "εlɔ\u0331η")
    .replace(/(?<!\p{L})(?:far|ɣar)(?!\p{L})/gu, "ɣar")
    .replace(/(?<!\p{L})(?:Far|Ɣar)(?!\p{L})/gu, "Ɣar")
    .replace(/(?<!\p{L})(?:Cu\]x\u0060|Cuɛŋä|Cuɔ\u0331ŋä)(?!\p{L})/gu, "Cuɔ\u0331ŋä")
    .replace(/(?<!\p{L})(?:lar\]|larɔ\u0332|larɛ)(?!\p{L})/gu, "larɛ")
    .replace(/(?<!\p{L})(?:L\]x\u0060|Lɛŋä|Lɔ\u0331ŋä)(?!\p{L})/gu, "Lɔ\u0331ŋä")
    .replace(/(?<!\p{L})(?:l\]\]xn5|lɛɛŋni\u0332|lɔ\u0331ɔ\u0331ŋni\u0332)(?!\p{L})/gu, "lɔ\u0331ɔ\u0331ŋni\u0332")
    .replace(/(?<!\p{L})(?:j56k|j5ök|ji\u0332ök)(?!\p{L})/gu, "ji\u0332ök")
    .replace(/(?<!\p{L})(?:r\]\]dun|rɛɛdun|rɔ\u0331ɔ\u0331dun)(?!\p{L})/gu, "rɔ\u0331ɔ\u0331dun")
    .replace(/(?<!\p{L})(?:du\]pn5|duɛpni\u0332|duɔ\u0331pni\u0332)(?!\p{L})/gu, "duɔ\u0331pni\u0332")
    .replace(/(?<!\p{L})(?:xuvth|ŋuɔ\u0332th|ŋuɛth)(?!\p{L})/gu, "ŋuɛth")
    .replace(/(?<!\p{L})(?:f\]1nkv|fɛa\u0332nkɛ|ɣɔ\u0331a\u0332nkɛ)(?!\p{L})/gu, "ɣɔ\u0331a\u0332nkɛ")
    .replace(/(?<!\p{L})(?:Du\]pdv|Duɛpdɛ|Duɔ\u0331pdɛ)(?!\p{L})/gu, "Duɔ\u0331pdɛ")
    .replace(/(?<!\p{L})(?:k\u0060r\]|kärɛ|kärɔ\u0332)(?!\p{L})/gu, "kärɔ\u0332")
    .replace(/(?<!\p{L})(?:thu\]\]k|thuɔ\u0331ɛk|thuɔ\u0331ɔ\u0331k)(?!\p{L})/gu, "thuɔ\u0331ɔ\u0331k")
    .replace(/(?<!\p{L})(?:D\]x|Dɛŋ|Dɔ\u0331ŋ)(?!\p{L})/gu, "Dɔ\u0331ŋ")
    .replace(/(?<!\p{L})(?:w`xku|wäxku|wäŋku)(?!\p{L})/gu, "wäŋku")
    .replace(/(?<!\p{L})(?:G6rv|Görɔ\u0332|Görɛ)(?!\p{L})/gu, "Görɛ")
    .replace(/(?<!\p{L})(?:G66rv|Göörɔ\u0332|Göörɛ)(?!\p{L})/gu, "Göörɛ")
    .replace(/(?<!\p{L})(?:Laarv|Laarɔ\u0332|Laarɛ)(?!\p{L})/gu, "Laarɛ")
    .replace(/(?<!\p{L})(?:du\]lv|duɛlɛ|duɔlɛ)(?!\p{L})/gu, "duɔlɛ")
    .replace(/(?<!\p{L})(?:F\]11nkv|Fɛa\u0332a\u0332nkɛ|Ɣɔ\u0331a\u0332a\u0332nkɛ)(?!\p{L})/gu, "Ɣɔ\u0331a\u0332a\u0332nkɛ")
    .replace(/(?<!\p{L})(?:f\]11nkv|fɛa\u0332a\u0332nkɛ|ɣɔ\u0331a\u0332a\u0332nkɛ)(?!\p{L})/gu, "ɣɔ\u0331a\u0332a\u0332nkɛ")
    .replace(/(?<!\p{L})(?:guvcnv|guɔ\u0332cnɛ|guɛcnɛ)(?!\p{L})/gu, "guɛcnɛ")
    .replace(/(?<!\p{L})(?:Vf\u0060n|Ɛfän|Ɛɣän)(?!\p{L})/gu, "Ɛɣän")
    .replace(/(?<!\p{L})(?:w5ecmu\]n|wi\u0332ecmuɛn|wi\u0332ecmuɔ\u0332n)(?!\p{L})/gu, "wi\u0332ecmuɔ\u0332n")
    .replace(/(?<!\p{L})(?:w5cmu\]n|wi\u0332cmuɛn|wi\u0332cmuɔ\u0332n)(?!\p{L})/gu, "wi\u0332cmuɔ\u0332n")
    .replace(/(?<!\p{L})(?:gu\]rn5|guɛrni\u0332|guɔ\u0331rni\u0332)(?!\p{L})/gu, "guɔ\u0331rni\u0332")
    .replace(/(?<!\p{L})(?:\{uank\]|\{uankɛ|ŋuankɛ)(?!\p{L})/gu, "ŋuankɛ")
    .replace(/(?<!\p{L})(?:F11ck\u0060|Fa\u0332a\u0332ckä|Ɣa\u0332a\u0332ckä)(?!\p{L})/gu, "Ɣa\u0332a\u0332ckä")
    .replace(/(?<!\p{L})(?:\{,ak|ŋɔak)(?!\p{L})/gu, "ŋɔak")
    .replace(/(?<!\p{L})(?:f77r\u0060|fo\u0332o\u0332rä|ɣo\u0332o\u0332rä)(?!\p{L})/gu, "ɣo\u0332o\u0332rä")
    .replace(/(?<!\p{L})(?:kuvvn5|kuɔ\u0332ɔ\u0332ni\u0332|kuɛɛni\u0332)(?!\p{L})/gu, "kuɛɛni\u0332")
    .replace(/(?<!\p{L})(?:d\]\]divn|dɛɛdiɛn|dɔ\u0331ɔ\u0331diɛn)(?!\p{L})/gu, "dɔ\u0331ɔ\u0331diɛn")
    .replace(/(?<!\p{L})(?:f1cdv|fa\u0332cdɛ|ɣa\u0332cdɛ)(?!\p{L})/gu, "ɣa\u0332cdɛ")
    .replace(/(?<!\p{L})(?:f11cksn|fa\u0332a\u0332ckɔn|ɣa\u0332a\u0332ckɔn)(?!\p{L})/gu, "ɣa\u0332a\u0332ckɔn")
    .replace(/(?<!\p{L})(?:cu\]p|cuɛp|cuɔ\u0331p)(?!\p{L})/gu, "cuɔ\u0331p")
    .replace(/(?<!\p{L})(?:k\]n|kɛn|kɔ\u0331n)(?!\p{L})/gu, "kɛn")
    .replace(/(?<!\p{L})(?:Divrv|Diɛrɔ\u0332|Diɛrɛ)(?!\p{L})/gu, "Diɛrɛ")
    .replace(/(?<!\p{L})(?:wurv|wurɔ\u0332|wurɛ)(?!\p{L})/gu, "wurɛ")
    .replace(/(?<!\p{L})(?:ivrv|diɛrɔ\u0332|diɛrɛ)(?!\p{L})/gu, "diɛrɛ")
    .replace(/(?<!\p{L})(?:Carv|Carɔ\u0332|Carɛ)(?!\p{L})/gu, "Carɛ")
    .replace(/(?<!\p{L})(?:r\]\]dan|rɛɛdan|rɔ\u0331ɔ\u0331dan)(?!\p{L})/gu, "rɔ\u0331ɔ\u0331dan")
    .replace(/(?<!\p{L})(?:k\]m|kɛm|kɔ\u0331m)(?!\p{L})/gu, "kɔ\u0331m")
    .replace(/(?<!\p{L})(?:bu\]lv|buɛlɛ|buɔ\u0331lɛ)(?!\p{L})/gu, "buɔ\u0331lɛ")
    .replace(/(?<!\p{L})(?:w55m\]n|wi\u0332i\u0332mɛn|wi\u0332i\u0332mɔ\u0331n)(?!\p{L})/gu, "wi\u0332i\u0332mɔ\u0331n")
    .replace(/(?<!\p{L})(?:Thu\]\]ku|Thu(?:ɛɛ|ɔ\u0331ɛ|ɔ\u0331ɔ\u0331)ku)(?!\p{L})/gu, "Thuɔ\u0331ɔ\u0331ku")
    .replace(/(?<!\p{L})(?:W`xku|Wäxku|Wäŋku)(?!\p{L})/gu, "Wäŋku")
    .replace(/(?<!\p{L})(?:Ku\]ndhu\]\]r5|Kuɛndhu(?:ɔ\u0332ɔ\u0332|ɛɛ)ri\u0332|Kuɔ\u0331ndhuɔ\u0332ɔ\u0332ri\u0332)(?!\p{L})/gu, "Kuɔ\u0331ndhuɔ\u0332ɔ\u0332ri\u0332")
    .replace(/(?<!\p{L})(?:xarv|ŋar(?:v|ɔ\u0332|ɛ))(?!\p{L})/gu, "ŋarɛ")
    .replace(/(?<!\p{L})(?:\u0060,ni\?|äɔni|ɣɔni)(?=$|[\s\p{P}])/gu, "ɣɔni")
    .replace(/(?<!\p{L})(?:gu@and,,\[dan|gua\u0332nd,,ŋdan|gua\u0332ndɔɔŋdan)(?=$|[\s\p{P}])/gu, "gua\u0332ndɔɔŋdan")
    .replace(/(?<!\p{L})(?:mand,,\[dan|mand,,ŋdan|mandɔɔŋdan)(?=$|[\s\p{P}])/gu, "mandɔɔŋdan")
    .replace(/(?<!\p{L})(?:\{u@,t|\{uɔ\u0332t|ŋuɔ\u0332t)(?=$|[\s\p{P}])/gu, "ŋuɔ\u0332t")
    .replace(/(?<!\p{L})(?:\{u,t=a|\{uɔtä|ŋuɔtä)(?=$|[\s\p{P}])/gu, "ŋuɔtä")
    .replace(/(?<!\p{L})(?:j57kv|j5o\u0332kɛ|ji\u0332o\u0332kɛ)(?=$|[\s\p{P}])/gu, "ji\u0332o\u0332kɛ")
    .replace(/(?<!\p{L})(?:fsm`|fɛmä|ɣɔmä)(?=$|[\s\p{P}])/gu, "ɣɔmä")
    .replace(/(?<!\p{L})(?:\{utk=a|\{utkä|ŋutkä)(?=$|[\s\p{P}])/gu, "ŋutkä")
    .replace(/(?<!\p{L})(?:~@,@,n|~ɔ\u0332ɔ\u0332n)(?=$|[\s\p{P}])/gu, "Ɣɔ\u0332ɔ\u0332n")
    .replace(/(?<!\p{L})(?:\u0060@,@,n|äɔ\u0332ɔ\u0332n|ɣɔ\u0332ɔ\u0332n)(?=$|[\s\p{P}])/gu, "ɣɔ\u0332ɔ\u0332n")
    .replace(/(?<!\p{L})(?:\u0060,@a@an|äɔa\u0332a\u0332n|ɣɔa\u0332a\u0332n)(?=$|[\s\p{P}])/gu, "ɣɔa\u0332a\u0332n")
    .replace(/(?<!\p{L})(?:\u0060,@an=a|äɔa\u0332nä|ɣɔa\u0332nä)(?=$|[\s\p{P}])/gu, "ɣɔa\u0332nä")
    .replace(/(?<!\p{L})(?:~@a@ack=a|~a\u0332a\u0332ckä|Ɣa\u0332a\u0332ckä)(?=$|[\s\p{P}])/gu, "Ɣa\u0332a\u0332ckä")
    .replace(/(?<!\p{L})(?:t@=\]@=\]|t@ɛ\u0308@ɛ\u0308|tɛ\u0332\u0308ɛ\u0332\u0308)(?=$|[\s\p{P}])/gu, "tɛ\u0332\u0308ɛ\u0332\u0308")
    .replace(/(?<!\p{L})(?:\u0060@a@acni|äa\u0332a\u0332cni|ɣa\u0332a\u0332cni)(?=$|[\s\p{P}])/gu, "ɣa\u0332a\u0332cni")
    .replace(/(?<!\p{L})(?:F5m|Fi\u0332m|Ɣi\u0332m)(?=$|[\s\p{P}])/gu, "Ɣi\u0332m")
    .replace(/(?<!\p{L})(?:f5m|fi\u0332m|ɣi\u0332m)(?=$|[\s\p{P}])/gu, "ɣi\u0332m")
    .replace(/(?<!\p{L})(?:di\]\]kdivn|diɛɛkdiɛn|diɔ\u0331ɔ\u0331kdiɛn)(?=$|[\s\p{P}])/gu, "diɔ\u0331ɔ\u0331kdiɛn")
    .replace(/(?<!\p{L})(?:C1xl\]x`|Ca\u0332ŋlɛŋä|Ca\u0332ŋlɔ\u0331ŋä|Cäxlɛŋä|C`xl\]x`)(?=$|[\s\p{P}])/gu, "Cäŋlɔ\u0331ŋä")
    .replace(/(?<!\p{L})(?:xu\]l|ŋuɛl|ŋuɔ\u0331l)(?=$|[\s\p{P}])/gu, "ŋuɔ\u0331l")
    .replace(/(?<!\p{L})(?:l\]\]x`|yɛɛŋä|Liŋkɔ|Lixkɔ|lɔ\u0331ɔ\u0331ŋä)(?=$|[\s\p{P}])/gu, "lɔ\u0331ɔ\u0331ŋä")
    .replace(/(?<!\p{L})du(?:\]pdu|ɛpdu|ɔ\u0331pdu)(?=$|[\s\p{P}])/gu, "duɔ\u0331pdu")
    .replace(/(?<!\p{L})du(?:\]r|ɛr|ɔ\u0331r)(?=$|[\s\p{P}])/gu, "duɔ\u0331r")
    .replace(/(?<!\p{L})t(?:\]t|ɛt|ɔ\u0331t)(?=$|[\s\p{P}])/gu, "tɔ\u0331t")
    .replace(/(?<!\p{L})t(?:\]w|ɛw|ɔ\u0331w)(?=$|[\s\p{P}])/gu, "tɔ\u0331w")
    .replace(/(?<!\p{L})(?:F66|Föö|Ɣöö)(?=$|[\s\p{P}])/gu, "Ɣöö")
    .replace(/(?<!\p{L})(?:f\]11n|fɛa\u0332a\u0332n|ɣɔ\u0331a\u0332a\u0332n)(?=$|[\s\p{P}])/gu, "ɣɔ\u0331a\u0332a\u0332n")
    .replace(/(?<!\p{L})du(?:\]pd\u0060|ɛpdä|ɔ\u0331pdä)(?=$|[\s\p{P}])/gu, "duɔ\u0331pdä")
    .replace(/(?<!\p{L})(?:~ä|Ɣä)(?=$|[\s\p{P}])/gu, "Ɣä")
    .replace(/(?<!\p{L})Beth-l(?:\]-\u0060\]m|ɛ-äɛm|ɛ-ɣɛm)(?=$|[\s\p{P}])/gu, "Beth-lɛ-ɣɛm")
    .replace(/(?<!\p{L})(?:@A\u0060|A\u0332ä|A\u0332ɣ)(?=$|[\s\p{P}])/gu, "A\u0332ɣ")
    .replace(/(?<!\p{L})(?:<-g=ath\s+t=ath|<-gäth(?:\s+|-)täth|Ɔ-gäth-täth)(?=$|[\s\p{P}])/gu, "Ɔ-gäth-täth")
    .replace(/(?<!\p{L})(?:~,,m=a|~,,mä|Ɣɔɔmä)(?=$|[\s\p{P}])/gu, "Ɣɔɔmä")
    .replace(/(?<!\p{L})(?:\u0060,m=a|äɔmä|ɣɔmä)(?=$|[\s\p{P}])/gu, "ɣɔmä")
    .replace(/(?<!\p{L})(?:\u0060@,@,ni|äɔ\u0332ɔ\u0332ni|ɣɔ\u0332ɔ\u0332ni)(?=$|[\s\p{P}])/gu, "ɣɔ\u0332ɔ\u0332ni")
    .replace(/(?<!\p{L})(?:\u0060@,n|äɔ\u0332n|ɣɔ\u0332n)(?=$|[\s\p{P}])/gu, "ɣɔ\u0332n")
    .replace(/(?<!\p{L})(?:ää|ɣä)(?=$|[\s\p{P}])/gu, "ɣä")
    .replace(/(?<!\p{L})(?:wa\u0332n,|w@an,)(?=$|[\s\p{P}])/gu, "wa\u0332nɔ")
    .replace(/(?<!\p{L})(?:OO\u0060|OOä|OOɣ)(?=$|[\s\p{P}])/gu, "OOɣ")
    .replace(/(?<!\p{L})(?:k,r\]|kɔrɔ[\u0331\u0332]|kɔrɛ)(?=$|[\s\p{P}])/gu, "kɔrɛ")
    .replace(/(?<!\p{L})\u0060==o=o(?=$|[\s\p{P}])/gu, "ɣöö")
    .replace(/(?<!\p{L})(?:äɛ\u0332öö|ɣöö)(?=$|[\s\p{P}])/gu, "ɣöö")
    .replace(/(?<!\p{L})Gu(?:\]c\]|ɔ\u0332cɛ|ɛcɛ)(?=$|[\s\p{P}])/gu, "Guɛcɛ")
    .replace(/(?<!\p{L})Ӧ(?:f|ɣ|ä)(?=$|[\s\p{P}])/gu, "Ӧɣ")
    .replace(/(?<!\p{L})fä(?=$|[\s\p{P}])/gu, "ɣä")
    .replace(/(?<!\p{L})Mu(?:\]lv|ɛlɛ|ɔ\u0331lɛ)(?=$|[\s\p{P}])/gu, "Muɔ\u0331lɛ")
    .replace(/(?<!\p{L})(?:Faal|Ɣaal)(?=$|[\s\p{P}])/gu, "Ɣaal")
    .replace(/(^|\s)\{ut(?=$|[\s\p{P}])/gu, (_, prefix) => `${prefix || " "}ŋut`)
    .replace(/(?<!\p{L})\{un(?=$|[\s\p{P}])/gu, "ŋun")
    .replace(/(?<!\p{L})B`th-l2\s+feem(?=$|[\s\p{P}])/gu, "Bäth-lë-ɣeem")
    .replace(/(?<!\p{L})thu(?:\]li|ɛli|ɔ\u0331li)(?=$|[\s\p{P}])/gu, "thuɔ\u0331li")
    .replace(/(?<!\p{L})thu(?:\]l|ɛl|ɔ\u0331l)(?=$|[\s\p{P}])/gu, "thuɔ\u0331l")
    .replace(/(?<!\p{L})thu(?:\]l5|ɛli\u0332|ɔ\u0331li\u0332)(?=$|[\s\p{P}])/gu, "thuɔ\u0331li\u0332")
    .replace(/(?<!\p{L})thu(?:\]x|ɛŋ|ɔ\u0331ŋ)(?=$|[\s\p{P}])/gu, "thuɔ\u0331ŋ")
    .replace(/(?<!\p{L})(?:j56thkun|ji\u0332öthkun)(?=$|[\s\p{P}])/gu, "ji\u0332öthkun")
    .replace(/(?<!\p{L})F\]\]d\u0060(?=$|[\s\p{P}])/gu, "Ɣɔ\u0332ɔ\u0332dä")
    .replace(/(?<!\p{L})Fɛɛdä(?=$|[\s\p{P}])/gu, "Ɣɔ\u0332ɔ\u0332dä")
    .replace(/(?<!\p{L})du(?:\]pdun|ɛpdun|ɔ\u0331pdun)(?=$|[\s\p{P}])/gu, "duɔ\u0331pdun")
    .replace(/(?<![\p{L}\p{N}])(?:6f|öf|öɣ)(?=$|[\s\p{P}])/gu, "öɣ")
    .replace(/(?<!\p{L})Vl\]x(?=$|[\s\p{P}])/gu, "Ɛlɔ\u0331ŋ")
    .replace(/(?<!\p{L})Ɛl(?:ɛŋ|ɔ\u0331ŋ)(?=$|[\s\p{P}])/gu, "Ɛlɔ\u0331ŋ")
    .replace(/(?<!\p{L})du(?:\]pdan|ɛpdan|ɔ\u0331pdan)(?=$|[\s\p{P}])/gu, "duɔ\u0331pdan")
    .replace(/(?<!\p{L})(?:F11c|Fa\u0332a\u0332c|Ɣa\u0332a\u0332c)(?=$|[\s\p{P}])/gu, "Ɣa\u0332a\u0332c")
    .replace(/(?<!\p{L})(?:f11c|fa\u0332a\u0332c|ɣa\u0332a\u0332c)(?=$|[\s\p{P}])/gu, "ɣa\u0332a\u0332c")
    .replace(/(?<!\p{L})Neer(?:v|ɛ|ɔ\u0332)(?=$|[\s\p{P}])/gu, "Neerɛ")
    .replace(/(?<!\p{L})Dhu(?:\]l|ɛl|ɔ\u0331l)(?=$|[\s\p{P}])/gu, "Dhuɔ\u0331l")
    .replace(/(?<!\p{L})wu(?:\]w|ɛw|ɔ\u0331w)(?=$|[\s\p{P}])/gu, "wuɔ\u0331w")
    .replace(/(?<!\p{L})L(?:\]1x|ɛa\u0332ŋ|ɔ\u0331a\u0332ŋ)(?=$|[\s\p{P}])/gu, "Lɔ\u0331a\u0332ŋ")
    .replace(/(?<!\p{L})L(?:\]1xv|ɛa\u0332ŋɛ|ɔ\u0331a\u0332ŋɛ)(?=$|[\s\p{P}])/gu, "Lɔ\u0331a\u0332ŋɛ")
    .replace(/(?<!\p{L})L(?:\]\]|ɛɛ|ɔ\u0331ɔ\u0331)d(?=$|[\s\p{P}])/gu, "Lɔ\u0331ɔ\u0331d")
    .replace(/(?<!\p{L})du(?:\]p|ɛp|ɔ\u0331p)(?=$|[\s\p{P}])/gu, "duɔ\u0331p")
    .replace(/(?<!\p{L})Beth-le-feem(?=$|[\s\p{P}])/gu, "Beth-le-ɣeem")
    .replace(/(?<!\p{L})\u0060@,@,k(?=$|[\s\p{P}])/gu, "ɣɔ\u0332ɔ\u0332k")
    .replace(/(?<!\p{L})äɔ\u0332ɔ\u0332k(?=$|[\s\p{P}])/gu, "ɣɔ\u0332ɔ\u0332k")
    .replace(/(?<!\p{L})Na-dhv-rv-th\u0060(?=$|[\s\p{P}])/gu, "Na-dhɛ-rɛ-thä")
    .replace(/(?<!\p{L})Na-dhɛ-r(?:ɔ\u0332|ɛ)-thä(?=$|[\s\p{P}])/gu, "Na-dhɛ-rɛ-thä")
    .replace(/(?<!\p{L})Cuar(?:v|ɛ|ɔ\u0332)(?=$|[\s\p{P}])/gu, "Cuarɛ")
    .replace(/(?<!\p{L})t(?:ɛɛcɛ|\]\]cv|ɔ\u0332ɔ\u0332cɛ)(?=$|[\s\p{P}])/gu, "tɔ\u0332ɔ\u0332cɛ")
    .replace(/(?<!\p{L})Guvc`(?=$|[\s\p{P}])/gu, "Guɛcä")
    .replace(/(?<!\p{L})Gu(?:ɛ|ɔ\u0332)cä(?=$|[\s\p{P}])/gu, "Guɛcä")
    .replace(/(?<!\p{L})J(?:\]c|ɛc|ɔ\u0332c)(?=$|[\s\p{P}])/gu, "Jɔ\u0332c")
    .replace(/(?<!\p{L})J(?:\]\]|ɛɛ|ɔ\u0331ɔ\u0331)r(?=$|[\s\p{P}])/gu, "Jɔ\u0331ɔ\u0331r")
    .replace(/(?<!\p{L})G(?:\]\]|ɛɛ|ɔ\u0331ɔ\u0331)ku(?=$|[\s\p{P}])/gu, "Gɔ\u0331ɔ\u0331ku")
    .replace(/(?<!\p{L})g(?:\]\]|ɛɛ|ɔ\u0331ɔ\u0331)k(?=$|[\s\p{P}])/gu, "gɔ\u0331ɔ\u0331k")
    .replace(/(?<!\p{L})l(?:\]x|ɛŋ|ɔ\u0331ŋ)(?=$|[\s\p{P}])/gu, "lɔ\u0331ŋ")
    .replace(/(?<!\p{L})g\]aa(?=$|[\s\p{P}])/gu, "gɔ\u0331aa")
    .replace(/(?<!\p{L})gɛaa(?=$|[\s\p{P}])/gu, "gɔ\u0331aa")
    .replace(/(?<!\p{L})gɔ\u0331aa(?=$|[\s\p{P}])/gu, "gɔ\u0331aa")
    .replace(/(?<!\p{L})l\]r(?=$|[\s\p{P}])/gu, "lɔ\u0331r")
    .replace(/(?<!\p{L})lɛr(?=$|[\s\p{P}])/gu, "lɔ\u0331r")
    .replace(/(?<!\p{L})lɔ\u0331r(?=$|[\s\p{P}])/gu, "lɔ\u0331r")
    .replace(/(?<!\p{L})l\]ac(?=$|[\s\p{P}])/gu, "lɔ\u0331ac")
    .replace(/(?<!\p{L})lɛac(?=$|[\s\p{P}])/gu, "lɔ\u0331ac")
    .replace(/(?<!\p{L})lɔ\u0331ac(?=$|[\s\p{P}])/gu, "lɔ\u0331ac")
    .replace(/(?<!\p{L})nyu\]n5(?=$|[\s\p{P}])/gu, "nyuɔ\u0331ni\u0332")
    .replace(/(?<!\p{L})nyuɛni\u0332(?=$|[\s\p{P}])/gu, "nyuɔ\u0331ni\u0332")
    .replace(/(?<!\p{L})nyuɔ\u0331ni\u0332(?=$|[\s\p{P}])/gu, "nyuɔ\u0331ni\u0332")
    .replace(/(?<!\p{L})~@a@ac(?=$|[\s\p{P}])/gu, "Ɣa\u0332a\u0332c")
    .replace(/(?<!\p{L})~a\u0332a\u0332c(?=$|[\s\p{P}])/gu, "Ɣa\u0332a\u0332c")
    .replace(/(?<!\p{L})`@a@ac(?=$|[\s\p{P}])/gu, "ɣa\u0332a\u0332c")
    .replace(/(?<!\p{L})äa\u0332a\u0332c(?=$|[\s\p{P}])/gu, "ɣa\u0332a\u0332c")
    .replace(/(?<!\p{L})g=a={2,}ay(?=$|[\s\p{P}])/gu, "gääy")
    .replace(/(?<!\p{L})gä={2,}äy(?=$|[\s\p{P}])/gu, "gääy")
    .replace(/(?<!\p{L})g=o=or\](?=$|[\s\p{P}])/gu, "göörɛ")
    .replace(/(?<!\p{L})göörɔ\u0332(?=$|[\s\p{P}])/gu, "göörɛ")
    .replace(/(?<!\p{L})göörɛ(?=$|[\s\p{P}])/gu, "göörɛ")
    .replace(/(?<!\p{L})([Kk])ɛa\u0332k(?=$|[\s\p{P}])/gu, (_, first) => `${first}ɔ\u0331a\u0332k`)
    .replace(/(?<!\p{L})([Kk])\]1k(?=$|[\s\p{P}])/gu, (_, first) => `${first}ɔ\u0331a\u0332k`)
    .replace(/(?<!\p{L})([Kk])ɔ\u0331a\u0332k(?=$|[\s\p{P}])/gu, (_, first) => `${first}ɔ\u0331a\u0332k`)
    .replace(/^>$/u, " , ")
    .replace(/(?<!\p{L})\^(?=$|[\s\p{P}])/gu, "Ö")
    .replace(/(?<!\p{L})l\]\]x(?=$|[\s\p{P}])/gu, "lɔ\u0331ɔ\u0331ŋ")
    .replace(/(?<!\p{L})lɛɛŋ(?=$|[\s\p{P}])/gu, "lɔ\u0331ɔ\u0331ŋ")
    .replace(/(?<!\p{L})mvrv(?=$|[\s\p{P}])/gu, "mɛrɛ")
    .replace(/(?<!\p{L})mɛrɔ\u0332(?=$|[\s\p{P}])/gu, "mɛrɛ")
    .replace(/(?<!\p{L})mɛrɛ(?=$|[\s\p{P}])/gu, "mɛrɛ")
    .replace(/(?<!\p{L})ciaxɔkä(?=$|[\s\p{P}])/gu, "ciaŋ,kä")
    .replace(/(?<!\p{L})ciax(?=$|[\s\p{P}])/gu, "ciaŋ")
    .replace(/(?<!\p{L})cu\]pd`(?=$|[\s\p{P}])/gu, "cuɔ\u0331pdä")
    .replace(/(?<!\p{L})cuɛpdä(?=$|[\s\p{P}])/gu, "cuɔ\u0331pdä")
    .replace(/(?<!\p{L})cu\]pd(?=$|[\s\p{P}]|`)/gu, "cuɔ\u0331pdä")
    .replace(/(?<!\p{L})d\]\](?=$|[\s\p{P}])/gu, "dɔ\u0331ɔ\u0331")
    .replace(/(?<!\p{L})dɛɛ(?=$|[\s\p{P}])/gu, "dɔ\u0331ɔ\u0331")
    .replace(/(?<!\p{L})Guvcnv(?=$|[\s\p{P}])/gu, "Guɛcnɛ")
    .replace(/(?<!\p{L})Guɔ\u0332cnɛ(?=$|[\s\p{P}])/gu, "Guɛcnɛ")
    .replace(/(?<!\p{L})Guɛcnɛ(?=$|[\s\p{P}])/gu, "Guɛcnɛ")
    .replace(/(?<!\p{L})C56tdv(?=$|[\s\p{P}])/gu, "Ci\u0332ötdɛ")
    .replace(/(?<!\p{L})=o=o`(?=$|[\s\p{P}])/gu, "ööɣ")
    .replace(/==a/gu, "ä")
    .replace(/(?<!\p{L})\]m,(?=$|[\s\p{P}])/gu, "ɛmɔ")
    .replace(/(?<!\p{L})~,(?=\p{L})/gu, "Ɣɔ")
    .replace(/(?<!\p{L})Y522(?=$|[\s\p{P}])/gu, "Yi\u0332ëë")
    .replace(/(?<!\p{L})\{ot\](?=$|[\s\p{P}])/gu, "ŋotɛ")
    .replace(/(?<!\p{L})\{u=\]tn@i(?=$|[\s\p{P}])/gu, "ŋuɛ\u0308tni\u0332")
    .replace(/(?<!\p{L})\{(?=[=@])/gu, "ŋ")
    .replace(/(?<!\p{L})x2r(?=$|[\s\p{P}])/gu, "ŋër")
    .replace(/(?<!\p{L})T\]rpu\]t(?=$|[\s\p{P}])/gu, "Tɔ\u0331rpuɔ\u0332t")
    .replace(/(?<!\p{L})gu,\[k\](?=$|[\s\p{P}])/gu, "guɔŋkɛ")
    .replace(/(?<!\p{L})gu\]rkv(?=$|[\s\p{P}])/gu, "guɔ\u0331rkɛ")
    .replace(/(?<!\p{L})gu\]r`(?=$|[\s\p{P}])/gu, "guɔ\u0331rä")
    .replace(/(?<!\p{L})gu\]r(?=$|[\s\p{P}])/gu, "guɔ\u0331r")
    .replace(/(?<!\p{L})g\]r(?=$|[\s\p{P}])/gu, "gɛr")
    .replace(/(?<!\p{L})(wiecmu|wicmu)\]n(?=$|[\s\p{P}])/gu, "$1ɔ\u0331n")
    .replace(/(?<!\p{L})`=an(?=$|[\s\p{P}])/gu, "ɣän")
    .replace(/(?<!\p{L})`=a(?=$|[\s\p{P}])/gu, "ɣä")
    .replace(/(?<!\p{L})~an(?=$|[\s\p{P}])/gu, "Ɣan")
    .replace(/(?<!\p{L})~=an(?=$|[\s\p{P}])/gu, "Ɣän")
    .replace(/(?<!\p{L})~=a(?=$|[\s\p{P}])/gu, "Ɣä")
    .replace(/(?<!\p{L})~=o=o(?=$|[\s\p{P}])/gu, "Ɣöö")
    .replace(/(?<!\p{L})\^\^f(?=$|[\s\p{P}])/gu, "ÖÖƔ")
    .replace(/(?<!\p{L})`@a@acku(?=$|[\s\p{P}])/gu, "ɣa\u0332a\u0332cku")
    .replace(/(?<!\p{L})f\]ndv(?=$|[\s\p{P}])/gu, "ɣɔ\u0331ndɛ")
    .replace(/(?<!\p{L})fɛndɛ(?=$|[\s\p{P}])/gu, "ɣɔ\u0331ndɛ")
    .replace(/(?<!\p{L})f11ck`(?=$|[\s\p{P}])/gu, "ɣa\u0332a\u0332ckä")
    .replace(/(?<!\p{L})(?:f11ckv|fa\u0332a\u0332ckɛ|ɣa\u0332a\u0332ckɛ)(?=$|[\s\p{P}])/gu, "fa\u0332a\u0332ckɛ")
    .replace(/(?<!\p{L})f(?:1c|11ck)(?=$|[\s\p{P}])/giu, "")
    .replace(/(?<!\p{L})J\]\]n(?=$|[\s\p{P}])/gu, "")
    .replace(/(?<!\p{L})xs1x(?=$|[\s\p{P}])/gu, "ŋɔa\u0332ŋ ")
    .replace(/(?<!\p{L})s,(?=$|[\s\p{P}])/gu, "ɔ,")
    .replace(/(?<!\p{L})f`(?=$|[\s\p{P}])/gu, "ɣä")
    .replace(/(?<!\p{L})f6(?=$|[\s\p{P}])/gu, "ɣö")
    .replace(/`/gu, "ä");
  // The embedded PDF fonts use ASCII aliases; nearby letters disambiguate their Nuer glyphs.
  corrected = corrected
    .replace(/xx(?=n)/giu, "ŋ")
    .replace(/x(?=ë\p{L})/giu, "ŋ")
    .replace(/x(?=ä)/giu, "ŋ")
    .replace(/x(?=[dn])/giu, "ŋ")
    .replace(/x(?=k[vɛ])/giu, "ŋ")
    .replace(/x(?=kä)/giu, "ŋ")
    .replace(/(?<!\p{L})([fF])än(?=$|[\s\p{P}])/gu, (_, first) => first === "F" ? "Ɣän" : "ɣän")
    .replace(/(?<!\p{L})Af(?=$|[\s\p{P}])/gu, "AƔ")
    .replace(/(^|\s)tɛthkɣ$/gu, "$1tɛthkä ")
    .replace(/ɣx(?=kɔ)/giu, "ɣŋ")
    .replace(/ux(?=[kn])/giu, "uŋ")
    .replace(/vv/gu, "ɛɛ")
    .replace(/(t)ɛɛ(?=w)/giu, "$1ɔ\u0332ɔ\u0332")
    .replace(/(?<!guu)(?<![äÄ])(?<!\p{L}\u0308)(?<!\p{L}\u0332)rɛ(?=ŋ|$|[\s\p{P}])/gu, "rɔ\u0332")
    .replace(/kɛ(?=c)/gu, "kɔ\u0332")
    .replace(/ruɛ(?=nɔ)/giu, "ruɔ\u0332")
    .replace(/tɛ(?=w)/gu, "tɔ\u0332")
    .replace(/(^|[\s\p{P}])f(?:öö|66)(?=$|[\s\p{P}])/gu, "$1Ɣöö")
    .replace(/(?<!\p{L})\^f(?=$|[\s\p{P}])/gu, "Ɣöö")
    .replace(/ööf(?=$|[\s\p{P}])/giu, "Ɣöö")
    .replace(/ɣɣ/gu, "ää")
    .replace(/([ɛƐ])\u0332[ɛƐ]/gu, "$1\u0308")
    .replace(/([ɛƐ])\u0308[ɛƐ]\u0332/gu, "$1\u0308")
    .replace(/~@o@or(?=$|[\s\p{P}])/gu, "Ɣo\u0332o\u0332r")
    .replace(/@,/gu, "ɔ\u0332")
    .replace(/@+([aAeEiIoOuUäÄëËöÖɛƐɔƆ])/gu, "$1\u0332")
    .replace(/i\u0332==ee(?=d\])/gu, "i\u0332ëë")
    .replace(/\u0332{2,}/gu, "\u0332")
    .replace(/Mock,(?=$|[\s\p{P}])/gu, "Mockɔ")
    .replace(/==([ɛƐ])/gu, "$1\u0308")
    .replace(/=([aeiou])/gi, "$1\u0308")
    .replace(/(?<!\p{L})fɣn(?=$|[\s\p{P}])/gu, "ɣän")
    .replace(/(?<!\p{L})[fF]Ɣ(?=$|[\s\p{P}])/gu, "Ɣä")
    .replace(/(?<!\p{L})[fF](?=[ɣƔöös])/gu, "Ɣ")
    .replace(/(?<!\p{L})v(?=i\u0332)/gu, "ɛ")
    .replace(/(?<!\p{L})([Tt])hu\](?=$|[\s\p{P}])/gu, (_, first) => `${first}huɔ\u0331`)
    .replace(/\]+/gu, (aliases) => "ɛ".repeat(aliases.length))
    .replace(/(?<!\p{L})fɛɛ(?=n)/gu, "ɣɔ\u0332ɔ\u0332")
    .replace(/,(?=>)/gu, "ɔ")
    .replace(/([\p{L}])(,+)(?=[\p{L}])/gu, (_, previous, aliases) => previous + "ɔ".repeat(aliases.length))
    .replace(/(^|\s)((?![ɔƆÖ])\p{L})(,+)(?=$|[\s\p{P}])/gu, (_, boundary, previous, aliases) => boundary + previous + "ɔ".repeat(aliases.length))
    .replace(/-(,+)(?=$|[\s\p{P}])/gu, (_, aliases) => `-${"ɔ".repeat(aliases.length)}`)
    .replace(/([\p{L}\p{M}])\[>/gu, "$1ŋ,")
    .replace(/(?<!a)(?<!a\u0332)(?<!öö)ɣ(?=[bcdfghjklmnpqrstwxyzŋ]|\s|[.!?;:]|$)/gu, "ä")
    .replace(/([\p{L}\p{M}])>(?=[\p{L}\p{M}\s]|$)/gu, "$1,")
    .replace(/\}/gu, "Ɛ")
    .replace(/\[(,+)(?=\p{L})/gu, (_, aliases) => `ŋ${"ɔ".repeat(aliases.length)}`)
    .replace(/(?<![\p{L}])\[(?=[\p{L},=])/gu, "ŋ")
    .replace(/([\p{L}\p{M}])\[(?=[\p{L}\p{M}]|[\s\p{P}]|$)/gu, "$1ŋ")
    .replace(/=([ɛƐ])/gu, "$1\u0308")
    .replace(/uɛɛ(?=\p{L})/giu, "uɔ\u0332ɔ\u0332")
    .replace(/v[xX](?=\p{L})/giu, "ɛŋ")
    .replace(/v(?=[bcdfghjklmnpqrstwxyzŋ])/gu, "ɛ")
    .replace(/(?<!\p{L})no\u0332o\u0332x(?!\p{L})/gu, "")
    .replace(/li\u0332ks/gu, "li\u0332kɔ\u0332")
    .replace(/ks/gu, "kɔ")
    .replace(/([\p{L}\p{M}])(s+)(?=[\p{L}\p{M}1]|[\s\p{P}]|$)/giu, (_, previous, aliases) => previous + (aliases[0] === aliases[0].toUpperCase() ? "Ɔ" : "ɔ").repeat(aliases.length))
    .replace(/(?<!\p{L})s(?!\p{L})/gu, "ɔ")
    .replace(/wuɛ(?=n)/giu, "wuɔ\u0332")
    .replace(/(?<!\p{L})muɛ(?=n)/giu, "muɔ\u0332")
    .replace(/uɛ(?=ny)/giu, "uɔ\u0332")
    .replace(/uɛ(?=ŋn)/giu, "uɔ\u0332")
    .replace(/uɛ(?=[tmkc])/giu, "uɔ\u0332")
    .replace(/(?<!\p{L})v(?!\p{L})/gu, "ɛ")
    .replace(/([bcdfghjklmnpqrstwxyzƔ])v(?=[bcdfghjklmnpqrstwxyzƔ]|$|[\s\p{P}])/giu, "$1ɛ")
    .replace(/uv(?=$|[\s\p{P}])/giu, "uɛ")
    .replace(/ŋv(?=$|[\s\p{P}])/gu, "ŋɛ")
    .replace(/x(?=ɛ)/giu, "ŋ")
    .replace(/(?<!\p{L})[xX](?!ë)(?=\p{L})/gu, "ŋ")
    .replace(/([\p{L}\p{M}])[xX](?=$|[\s\p{P}])/gu, "$1ŋ")
    .replace(/(?<!\p{L})V(?=[\p{L}]|[\s\p{P}]|$)/gu, "Ɛ")
    .replace(/([Gg])(s+)(?=[a-z])/giu, (_, consonant, alias) => consonant + (alias[0] === alias[0].toUpperCase() ? "Ɔ" : "ɔ").repeat(alias.length))
    .replace(/Ɣ(?=[bcdfghjklmnpqrstwxyzŋ])/gu, "ä")
    .replace(/([\p{L}])=(?=[\p{L}])/gu, (_, previous) => `${previous}${previous === previous.toUpperCase() ? "Ɛ" : "ɛ"}\u0332`)
    .replace(/([\p{L}])!(?=\p{L})/gu, "$1A\u0332")
    .replace(/(?<!\p{L})%-(?=\p{L})/gu, "I\u0332-")
    .replace(/(^|\s)%(?=$|\s)/gu, "$1I\u0332")
    .replace(/(?<!\p{L})%(?=\p{L})/gu, "I\u0332")
    .replace(/([\p{L}])%(?=\p{L})/gu, "$1I\u0332")
    .replace(/(?<=\p{L})5(1+)(?=$|[\s\p{P}])/gu, (_, ones) => "i\u0332" + "a\u0332".repeat(ones.length));

  for (const [digit, replacement] of [
    ["0", "ɛ\u0308"],
    ["1", "a\u0332"],
    ["2", "ë"],
    ["3", "e\u0332"],
    ["4", "ɛ\u0332\u0308"],
    ["5", "i\u0332"],
    ["6", "ö"],
    ["7", "o\u0332"],
    ["9", "u\u0332"],
  ]) {
    corrected = replacePdfDigit(corrected, digit, replacement);
  }

  corrected = corrected
    .replace(/(?<!\p{L})5(?!\p{L})/gu, "i\u0332")
    .replace(/(?<!\p{L})22(?!\p{L})/gu, "ëë")
    .replace(/(?<!\p{L})([xX])ë(?!\p{L})/gu, (_, letter) => `${letter}2`)
    .replace(/x(?=i\u0332)/giu, "ŋ")
    .replace(/(?<!\p{L})[xX](?!ë)(?=\p{L})/gu, "ŋ")
    .replace(/([\p{L}\p{M}])[xX](?=$|[\s\p{P}])/gu, "$1ŋ")
    .replace(/ööf(?=$|[\s\p{P}])/giu, "ööɣ")
    .replace(/(?<!\p{L})fööŋ(?=$|[\s\p{P}])/gu, "ɣööŋ");
  corrected = corrected.normalize("NFC")
    .replace(/(?<!\p{L})Göör(?:ɔ\u0332|v)(?=$|[\s\p{P}])/gu, "Göörɛ")
    .replace(/(?<!\p{L})Göörɛ(?=$|[\s\p{P}])/gu, "Göörɛ")
    .replace(/(?<!\p{L})Guɔ\u0332cnɛ(?=$|[\s\p{P}])/gu, "Guɛcnɛ")
    .replace(/(?<!\p{L})Guvcnv(?=$|[\s\p{P}])/gu, "Guɛcnɛ")
    .replace(/(?<!\p{L})Guɛcnɛ(?=$|[\s\p{P}])/gu, "Guɛcnɛ")
    .replace(/iv(?=$|[\s\p{P}])/gu, "iɛ")
    .replace(/(?<!\p{L})jɛɛr(?=$|[\s\p{P}])/gu, "jɔ\u0332ɔ\u0332r")
    .replace(/(?<!guu)(?<![äÄ])(?<!\p{L}\u0308)(?<!\p{L}\u0332)rɛ(?=ŋ|$|[\s\p{P}])/gu, "rɔ\u0332")
    .replace(/ciaŋɔkä(?=$|[\s\p{P}])/gu, "ciaŋ,kä")
    .replace(/cuɛpd(?=$|[\s\p{P}])/gu, "cuɔ\u0331pdä")
    .replace(/mɛrɔ\u0332/g, "mɛrɛ")
    .replace(/Tɛɛ(?=w)/gu, "Tɔ\u0332ɔ\u0332")
    .replace(/(?<!\p{L})I\u0332thɛruɛl(?=$|[\s\p{P}])/gu, "I\u0332thɛ-ruɛl")
    .replace(/ŋɛ(?=a\u0332a\u0332)/gu, "ŋɔ\u0332")
    .replace(/dɛ(?=(?:diɛn|ŋ))/gu, "dɔ\u0332")
    .replace(/([dD])iɛ(?=k)/gu, (_, first) => `${first}iɔ\u0331`)
    .replace(/kɛ(?=(?:c|a\u0332c|ŋ))/gu, "kɔ\u0332")
    .replace(/Kɛ(?=a\u0332c)/gu, "Kɔ\u0332")
    .replace(/(?<!\p{L})af(?=$|[\s\p{P}])/gu, "aɣ")
    .replace(/(?<!\p{L})vɔ(?!\p{L})/gu, "Ɛ,")
    .replace(/(?<!\p{L})Thuɛr(?=$|[\s\p{P}])/gu, "Thuɔ\u0331r")
    .replace(/(?<!\p{L})Thu\]l(?=$|[\s\p{P}])/gu, "Thuɔ\u0331l")
    .replace(/(?<!\p{L})Thuɛl(?=$|[\s\p{P}])/gu, "Thuɔ\u0331l")
    .replace(/(?<!\p{L})t\]11c(?=$|[\s\p{P}])/gu, "tɔ\u0331a\u0332a\u0332c")
    .replace(/(?<!\p{L})tɛa\u0332a\u0332c(?=$|[\s\p{P}])/gu, "tɔ\u0331a\u0332a\u0332c")
    .replace(/(?<!\p{L})ruɛp(?=$|[\s\p{P}])/gu, "ruɔ\u0331p")
    .replace(/(?<!\p{L})puɛl(?=$|[\s\p{P}])/gu, "puɔ\u0331l")
    .replace(/(?<!\p{L})f\]\]k(?=$|[\s\p{P}])/gu, "ɣɔ\u0331ɔ\u0331k")
    .replace(/(?<!\p{L})fɛɛk(?=$|[\s\p{P}])/gu, "ɣɔ\u0331ɔ\u0331k")
    .replace(/(?<!\p{L})r\]\]divn(?=$|[\s\p{P}])/gu, "rɔ\u0331ɔ\u0331diɛn")
    .replace(/(?<!\p{L})rɛɛdiɛn(?=$|[\s\p{P}])/gu, "rɔ\u0331ɔ\u0331diɛn")
    .replace(/(?<!\p{L})cuɛŋ(?=$|[\s\p{P}])/gu, "cuɔ\u0331ŋ")
    .replace(/(?<!\p{L})Kɛc(?=$|[\s\p{P}])/gu, "Kɔ\u0331c")
    .replace(/(?<!\p{L})ɛlɛŋ(?=$|[\s\p{P}])/gu, "ɛlɔ\u0331ŋ")
    .replace(/(?<!\p{L})tɛa\u0332cnɛ(?=$|[\s\p{P}])/gu, "tɔ\u0331a\u0332cnɛ")
    .replace(/(?<!\p{L})lɛa\u0332ŋnɛ(?=$|[\s\p{P}])/gu, "lɔ\u0331a\u0332ŋnɛ")
    .replace(/(?<!\p{L})buɛli\u0332(?=$|[\s\p{P}])/gu, "buɔ\u0331li\u0332")
    .replace(/(?<!\p{L})buɛl(?=$|[\s\p{P}])/gu, "buɔ\u0331l")
    .replace(/(?<!\p{L})Fä(?=$|[\s\p{P}])/gu, "Ɣä ")
    .replace(/(?<!\p{L})guɔ\u0332cä(?=$|[\s\p{P}])/gu, "guɛcä")
    .replace(/äöö/gu, "Ɣöö")
    .replace(/äɔaa/gu, "Ɣɔaa")
    .replace(/(?<!\p{L})mock,(?=$|[\s\p{P}])/gu, "mockɔ")
    .replace(/(?<!\p{L})ru\]n(?=$|[\s\p{P}])/gu, "ruɔ\u0331n")
    .replace(/(?<!\p{L})ruɛn(?=$|[\s\p{P}])/gu, "ruɔ\u0331n")
    .replace(/(?<!\p{L})äɔw(?=$|[\s\p{P}])/gu, "ɣɔw")
    .replace(/(?<!\p{L})äɔamkɛ(?=$|[\s\p{P}])/gu, "ɣɔamkɛ")
    .replace(/(?<!\p{L})ɣɔamkɛ(?=$|[\s\p{P}])/gu, "ɣɔamkɛ")
    .replace(/nyua\u0332nk,(?=$|[\s\p{P}])/gu, "nyua\u0332nkɔ")
    .replace(/lätk,(?=$|[\s\p{P}])/gu, "lätkɔ")
    .replace(/liŋk,(?=$|[\s\p{P}])/gu, "liŋkɔ")
    .replace(/thiëck,(?=$|[\s\p{P}])/gu, "thiëckɔ")
    .replace(/ŋa\u0332ck,(\s*)$/gu, (_, spaces) => `ŋa\u0332ckɔ${spaces}`)
    .replace(/(?<!\p{L})kɛfa\u0332a\u0332cdiɛn(?=$|[\s\p{P}])/gu, "kɛɣa\u0332a\u0332cdiɛn")
    .replace(/a\u0332ä(?=$|[\s\p{P}])/gu, "a\u0332ɣ")
    .replace(/(?<!\p{L})aä\u0332(?=$|[\s\p{P}])/gu, "a\u0332ɣ")
    .replace(/(?<!\p{L})aä(?=$|[\s\p{P}])/gu, "aɣ")
    .replace(/(?<!\p{L})Aä(?=$|[\s\p{P}])/gu, "Aɣ")
    .replace(/(?<!\p{L})Oä(?=$|[\s\p{P}])/gu, "Oɣ")
    .replace(/(?<!\p{L})gɛw(?=\p{L}|$|[\s\p{P}])/gu, "gɔ\u0332w")
    .replace(/(?<!\p{L})tɛɛc(?=$|[\s\p{P}])/gu, "tɔ\u0332ɔ\u0332c")
    .replace(/(?<!\p{L})nyɛɛth(?=$|[\s\p{P}])/gu, "nyɔ\u0332ɔ\u0332th")
    .replace(/(?<!\p{L})ŋɛaak(?=$|[\s\p{P}])/gu, "ŋɔ\u0332aak")
    .replace(/(?<!\p{L})ŋɛth(?=$|[\s\p{P}])/gu, "ŋɔ\u0332th")
    .replace(/(?<!\p{L})bɛm(?=$|[\s\p{P}])/gu, "bɔ\u0332m")
    .replace(/(?<!\p{L})Fɛɛn(?=$|[\s\p{P}])/gu, "ɣɔ\u0332ɔ\u0332n")
    .replace(/(?<!\p{L})derɔ\u0332(?=$|[\s\p{P}])/gu, "derɛ")
    .replace(/(?<!\p{L})kuɔ\u0332ɔ\u0332n(?=$|[\s\p{P}])/gu, "kuɛɛn")
    .replace(/(?<!\p{L})du\]pda(?=$|[\s\p{P}])/gu, "duɔ\u0331pda")
    .replace(/(?<!\p{L})duɛpda(?=$|[\s\p{P}])/gu, "duɔ\u0331pda")
    .replace(/(?<!\p{L})duɛpdɛ(?=$|[\s\p{P}])/gu, "duɔ\u0332pdɛ")
    .replace(/(?<!\p{L})tɛɛwɛ(?=$|[\s\p{P}])/gu, "tɔ\u0332ɔ\u0332wɛ")
    .replace(/(?<!\p{L})kɛkä(?=$|[\s\p{P}])/gu, "kɔ\u0332kä")
    .replace(/(?<!\p{L})fa\u0332a\u0332cdä(?=$|[\s\p{P}])/gu, "ɣa\u0332a\u0332cdä")
    .replace(/(?<!\p{L})cuɛŋä(?=$|[\s\p{P}])/gu, "cuɔ\u0332ŋä")
    .replace(/(?<!\p{L})lɛa\u0332ŋ(?=$|[\s\p{P}])/gu, "lɔ\u0332a\u0332ŋ")
    .replace(/(?<!\p{L})Yɛɛŋ(?=$|[\s\p{P}])/gu, "Yɔ\u0332ɔ\u0332ŋ")
    .replace(/(?<!\p{L})yuɔrɔ\u0332(?=$|[\s\p{P}])/gu, "yuɔrɛ")
    .replace(/(?<!\p{L})lɛŋä(?=$|[\s\p{P}])/gu, "lɔ\u0332ŋä")
    .replace(/(?<!\p{L})cuarɔ\u0332(?=$|[\s\p{P}])/gu, "cuarɛ")
    .replace(/(?<!\p{L})nhialɔv(?=$|[\s\p{P}])/gu, "nhial,ɛ")
    .replace(/(?<!\p{L})tɛa\u0332wä(?=$|[\s\p{P}])/gu, "tɔ\u0332a\u0332wä")
    .replace(/(?<!\p{L})Buɛlädu(?=$|[\s\p{P}])/gu, "Buɔ\u0332lädu")
    .replace(/\(öŋ\)/gu, "(6x)")
    .replace(/(?<!\p{L})Ɛɔ(?=$|[\s\p{P}])/gu, "Ɛ,")
    .replace(/(?<!\p{L})kuɔ\u0332th(?=$|[\s\p{P}])/gu, "kuɛth")
    .replace(/(?<!\p{L})Kɛkä(?=$|[\s\p{P}])/gu, "Kɔ\u0331kä")
    .replace(/(?<!\p{L})Kɔ\u0331kä(?=$|[\s\p{P}])/gu, "Kɔ\u0331kä")
    .replace(/(?<!\p{L})Tɛɛcɛ(?=$|[\s\p{P}])/gu, "Tɔ\u0331ɔ\u0331cɛ")
    .replace(/(?<!\p{L})Tɔ\u0331ɔ\u0331cɛ(?=$|[\s\p{P}])/gu, "Tɔ\u0331ɔ\u0331cɛ")
    .replace(/(?<!\p{L})Kɛa\u0332a\u0332kdɛ(?=$|[\s\p{P}])/gu, "Kɔ\u0331a\u0332a\u0332kdɛ")
    .replace(/(?<!\p{L})Kɔ\u0331a\u0332a\u0332kdɛ(?=$|[\s\p{P}])/gu, "Kɔ\u0331a\u0332a\u0332kdɛ")
    .replace(/(?<!\p{L})diɛɛrɔ\u0332(?=$|[\s\p{P}])/gu, "diɛɛrɛ")
    .replace(/(?<!\p{L})diɛɛrɛ(?=$|[\s\p{P}])/gu, "diɛɛrɛ")
    .replace(/(?<!\p{L})Cvi-ta\u0332n(?=$|[\s\p{P}])/gu, "Cɛi-ta\u0332n")
    .replace(/(?<!\p{L})Cɛi-ta\u0332n(?=$|[\s\p{P}])/gu, "Cɛi-ta\u0332n")
    .replace(/(?<!\p{L})Buɛlɛ(?=$|[\s\p{P}])/gu, "Buɔ\u0331lɛ")
    .replace(/(?<!\p{L})Buɔ\u0331lɛ(?=$|[\s\p{P}])/gu, "Buɔ\u0331lɛ")
    .replace(/(?<!\p{L})tɛa\u0332c(?=$|[\s\p{P}])/gu, "tɔ\u0331a\u0332c")
    .replace(/(?<!\p{L})tɔ\u0331a\u0332c(?=$|[\s\p{P}])/gu, "tɔ\u0331a\u0332c")
    .replace(/(?<!\p{L})wäxkiɛn(?=$|[\s\p{P}])/gu, "wäŋkiɛn")
    .replace(/(?<!\p{L})wäŋkiɛn(?=$|[\s\p{P}])/gu, "wäŋkiɛn")
    .replace(/(?<!\p{L})göör(?:ɛ|ɔ\u0332)(?=$|[\s\p{P}])/gu, "göörɛ")
    .replace(/(?<!\p{L})(?:äɔni|ɣɔni)(?=$|[\s\p{P}])/gu, "ɣɔni")
    .replace(/(?<!\p{L})(?:äa\u0332a\u0332cni|ɣa\u0332a\u0332cni)(?=$|[\s\p{P}])/gu, "ɣa\u0332a\u0332cni")
    .replace(/(?<!\p{L})du(?:ɛpdu|ɔ\u0331pdu)(?=$|[\s\p{P}])/gu, "duɔ\u0331pdu")
    .replace(/(?<!\p{L})(?:Föö|Ɣöö)(?=$|[\s\p{P}])/gu, "Ɣöö")
    .replace(/(?<!\p{L})(?:fɛa\u0332a\u0332n|ɣɔ\u0331a\u0332a\u0332n)(?=$|[\s\p{P}])/gu, "ɣɔ\u0331a\u0332a\u0332n")
    .replace(/(?<!\p{L})du(?:ɛpdä|ɔ\u0331pdä)(?=$|[\s\p{P}])/gu, "duɔ\u0331pdä")
    .replace(/(?<!\p{L})(?:~ä|Ɣä)(?=$|[\s\p{P}])/gu, "Ɣä")
    .replace(/(?<!\p{L})Beth-lɛ-(?:äɛm|ɣɛm)(?=$|[\s\p{P}])/gu, "Beth-lɛ-ɣɛm")
    .replace(/(?<!\p{L})A\u0332(?:ä|ɣ)(?=$|[\s\p{P}])/gu, "A\u0332ɣ")
    .replace(/(?<!\p{L})(?:<-gäth(?:\s+|-)täth|Ɔ-gäth-täth)(?=$|[\s\p{P}])/gu, "Ɔ-gäth-täth")
    .replace(/(?<!\p{L})(?:äɔmä|ɣɔmä)(?=$|[\s\p{P}])/gu, "ɣɔmä")
    .replace(/(?<!\p{L})(?:äɔ\u0332ɔ\u0332ni|ɣɔ\u0332ɔ\u0332ni)(?=$|[\s\p{P}])/gu, "ɣɔ\u0332ɔ\u0332ni")
    .replace(/(?<!\p{L})(?:äɔ\u0332n|ɣɔ\u0332n)(?=$|[\s\p{P}])/gu, "ɣɔ\u0332n")
    .replace(/(?<!\p{L})Ɣɔɔmä(?=$|[\s\p{P}])/gu, "Ɣɔɔmä")
    .replace(/(?<!\p{L})ɣä(?=$|[\s\p{P}])/gu, "ɣä")
    .replace(/(?<!\p{L})wa\u0332nɔ(?=$|[\s\p{P}])/gu, "wa\u0332nɔ")
    .replace(/(?<!\p{L})OO(?:ä|ɣ)(?=$|[\s\p{P}])/gu, "OOɣ")
    .replace(/(?<!\p{L})kɔr(?:ɔ[\u0331\u0332]|ɛ)(?=$|[\s\p{P}])/gu, "kɔrɛ")
    .replace(/(?<!\p{L})(?:äɛ\u0332öö|ɣöö)(?=$|[\s\p{P}])/gu, "ɣöö")
    .replace(/(?<!\p{L})Gu(?:ɔ\u0332cɛ|ɛcɛ)(?=$|[\s\p{P}])/gu, "Guɛcɛ")
    .replace(/(?<!\p{L})gu(?:ɔ\u0332cɛ|ɛcɛ)(?=$|[\s\p{P}])/gu, "guɛcɛ")
    .replace(/(?<!\p{L})Ӧ(?:ɣ|ä)(?=$|[\s\p{P}])/gu, "Ӧɣ")
    .replace(/(?<!\p{L})ɣä(?=$|[\s\p{P}])/gu, "ɣä")
    .replace(/(?<!\p{L})Mu(?:ɛlɛ|ɔ\u0331lɛ)(?=$|[\s\p{P}])/gu, "Muɔ\u0331lɛ")
    .replace(/(?<!\p{L})Ɣaal(?=$|[\s\p{P}])/gu, "Ɣaal")
    .replace(/(?<!\p{L})thu(?:ɛli|ɔ\u0331li)(?=$|[\s\p{P}])/gu, "thuɔ\u0331li")
    .replace(/(?<!\p{L})ji\u0332öthkun(?=$|[\s\p{P}])/gu, "ji\u0332öthkun")
    .replace(/(?<!\p{L})Ɣɔ\u0332ɔ\u0332dä(?=$|[\s\p{P}])/gu, "Ɣɔ\u0332ɔ\u0332dä")
    .replace(/(?<!\p{L})du(?:ɛpdun|ɔ\u0331pdun)(?=$|[\s\p{P}])/gu, "duɔ\u0331pdun")
    .replace(/(?<!\p{L})(?:öä|öɣ)(?=$|[\s\p{P}])/gu, "öɣ")
    .replace(/(?<!\p{L})Ɛl(?:ɛŋ|ɔ\u0331ŋ)(?=$|[\s\p{P}])/gu, "Ɛlɔ\u0331ŋ")
    .replace(/(?<!\p{L})du(?:ɛpdan|ɔ\u0331pdan)(?=$|[\s\p{P}])/gu, "duɔ\u0331pdan")
    .replace(/(?<!\p{L})(?:fa\u0332a\u0332c|ɣa\u0332a\u0332c)(?=$|[\s\p{P}])/gu, "ɣa\u0332a\u0332c")
    .replace(/(?<!\p{L})Neer(?:ɛ|ɔ\u0332)(?=$|[\s\p{P}])/gu, "Neerɛ")
    .replace(/(?<!\p{L})Dhu(?:ɛl|ɔ\u0331l)(?=$|[\s\p{P}])/gu, "Dhuɔ\u0331l")
    .replace(/(?<!\p{L})wu(?:ɛw|ɔ\u0331w)(?=$|[\s\p{P}])/gu, "wuɔ\u0331w")
    .replace(/(?<!\p{L})L(?:ɛa\u0332ŋ|ɔ\u0331a\u0332ŋ)(?=$|[\s\p{P}])/gu, "Lɔ\u0331a\u0332ŋ")
    .replace(/(?<!\p{L})L(?:ɛa\u0332ŋɛ|ɔ\u0331a\u0332ŋɛ)(?=$|[\s\p{P}])/gu, "Lɔ\u0331a\u0332ŋɛ")
    .replace(/(?<!\p{L})du(?:ɛp|ɔ\u0331p)(?=$|[\s\p{P}])/gu, "duɔ\u0331p")
    .replace(/(?<!\p{L})Beth-le-(?:fee|ɣee)m(?=$|[\s\p{P}])/gu, "Beth-le-ɣeem")
    .replace(/(?<!\p{L})(?:ä|ɣ)ɔ\u0332ɔ\u0332k(?=$|[\s\p{P}])/gu, "ɣɔ\u0332ɔ\u0332k")
    .replace(/(?<!\p{L})Na-dhɛ-r(?:ɔ\u0332|ɛ)-thä(?=$|[\s\p{P}])/gu, "Na-dhɛ-rɛ-thä")
    .replace(/(?<!\p{L})Cuar(?:ɛ|ɔ\u0332)(?=$|[\s\p{P}])/gu, "Cuarɛ")
    .replace(/(?<!\p{L})t(?:ɛɛcɛ|ɔ\u0332ɔ\u0332cɛ)(?=$|[\s\p{P}])/gu, "tɔ\u0332ɔ\u0332cɛ")
    .replace(/(?<!\p{L})Gu(?:ɛ|ɔ\u0332)cä(?=$|[\s\p{P}])/gu, "Guɛcä")
    .replace(/(?<!\p{L})Gu(?:\]rnv|ɛrnɛ|ɔ\u0331rnɛ)(?=$|[\s\p{P}])/gu, "Guɔ\u0331rnɛ")
    .replace(/(?<!\p{L})(?:~a\u0332a\u0332c|Ɣa\u0332a\u0332c)(?=$|[\s\p{P}])/gu, "Ɣa\u0332a\u0332c")
    .replace(/(?<!\p{L})(?:äa\u0332a\u0332c|ɣa\u0332a\u0332c)(?=$|[\s\p{P}])/gu, "ɣa\u0332a\u0332c")
    .replace(/(?<!\p{L})g(?:ä={2,}äy|ääy)(?=$|[\s\p{P}])/gu, "gääy")
    .replace(/(?<!\p{L})g(?:ɛaa|ɔ\u0331aa)(?=$|[\s\p{P}])/gu, "gɔ\u0331aa")
    .replace(/(?<!\p{L})l(?:ɛr|ɔ\u0331r)(?=$|[\s\p{P}])/gu, "lɔ\u0331r")
    .replace(/(?<!\p{L})l(?:ɛac|ɔ\u0331ac)(?=$|[\s\p{P}])/gu, "lɔ\u0331ac")
    .replace(/(?<!\p{L})nyu(?:ɛni\u0332|ɔ\u0331ni\u0332)(?=$|[\s\p{P}])/gu, "nyuɔ\u0331ni\u0332")
    .replace(/(?<!\p{L})J(?:ɛc|ɔ\u0332c)(?=$|[\s\p{P}])/gu, "Jɔ\u0332c")
    .replace(/(?<!\p{L})Lar(?:v|ɛ|ɔ\u0332)(?=$|[\s\p{P}])/gu, "Larɛ")
    .replace(/(?<!\p{L})(?:Cu\]x\u0060|Cuɛŋä|Cuɔ\u0331ŋä)(?!\p{L})/gu, "Cuɔ\u0331ŋä")
    .replace(/(?<!\p{L})(?:lar\]|larɔ\u0332|larɛ)(?!\p{L})/gu, "larɛ")
    .replace(/(?<!\p{L})(?:L\]x\u0060|Lɛŋä|Lɔ\u0331ŋä)(?!\p{L})/gu, "Lɔ\u0331ŋä")
    .replace(/(?<!\p{L})(?:l\]\]xn5|lɛɛŋni\u0332|lɔ\u0331ɔ\u0331ŋni\u0332)(?!\p{L})/gu, "lɔ\u0331ɔ\u0331ŋni\u0332")
    .replace(/(?<!\p{L})(?:j56k|j5ök|ji\u0332ök)(?!\p{L})/gu, "ji\u0332ök")
    .replace(/(?<!\p{L})(?:r\]\]dun|rɛɛdun|rɔ\u0331ɔ\u0331dun)(?!\p{L})/gu, "rɔ\u0331ɔ\u0331dun")
    .replace(/(?<!\p{L})(?:du\]pn5|duɛpni\u0332|duɔ\u0331pni\u0332)(?!\p{L})/gu, "duɔ\u0331pni\u0332")
    .replace(/(?<!\p{L})(?:xuvth|ŋuɔ\u0332th|ŋuɛth)(?!\p{L})/gu, "ŋuɛth")
    .replace(/(?<!\p{L})(?:f\]1nkv|fɛa\u0332nkɛ|ɣɔ\u0331a\u0332nkɛ)(?!\p{L})/gu, "ɣɔ\u0331a\u0332nkɛ")
    .replace(/(?<!\p{L})(?:Du\]pdv|Duɛpdɛ|Duɔ\u0331pdɛ)(?!\p{L})/gu, "Duɔ\u0331pdɛ")
    .replace(/(?<!\p{L})(?:k\u0060r\]|kärɛ|kärɔ\u0332)(?!\p{L})/gu, "kärɔ\u0332")
    .replace(/(?<!\p{L})(?:thu\]\]k|thuɔ\u0331ɛk|thuɔ\u0331ɔ\u0331k)(?!\p{L})/gu, "thuɔ\u0331ɔ\u0331k")
    .replace(/(?<!\p{L})(?:D\]x|Dɛŋ|Dɔ\u0331ŋ)(?!\p{L})/gu, "Dɔ\u0331ŋ")
    .replace(/(?<!\p{L})(?:w`xku|wäxku|wäŋku)(?!\p{L})/gu, "wäŋku")
    .replace(/(?<!\p{L})(?:G6rv|Görɔ\u0332|Görɛ)(?!\p{L})/gu, "Görɛ")
    .replace(/(?<!\p{L})(?:Laarv|Laarɔ\u0332|Laarɛ)(?!\p{L})/gu, "Laarɛ")
    .replace(/(?<!\p{L})(?:du\]lv|duɛlɛ|duɔlɛ)(?!\p{L})/gu, "duɔlɛ")
    .replace(/(?<!\p{L})(?:F\]11nkv|Fɛa\u0332a\u0332nkɛ|Ɣɔ\u0331a\u0332a\u0332nkɛ)(?!\p{L})/gu, "Ɣɔ\u0331a\u0332a\u0332nkɛ")
    .replace(/(?<!\p{L})(?:f\]11nkv|fɛa\u0332a\u0332nkɛ|ɣɔ\u0331a\u0332a\u0332nkɛ)(?!\p{L})/gu, "ɣɔ\u0331a\u0332a\u0332nkɛ")
    .replace(/(?<!\p{L})(?:guvcnv|guɔ\u0332cnɛ|guɛcnɛ)(?!\p{L})/gu, "guɛcnɛ")
    .replace(/(?<!\p{L})(?:Vf\u0060n|Ɛfän|Ɛɣän)(?!\p{L})/gu, "Ɛɣän")
    .replace(/(?<!\p{L})(?:w5ecmu\]n|wi\u0332ecmuɛn|wi\u0332ecmuɔ\u0332n)(?!\p{L})/gu, "wi\u0332ecmuɔ\u0332n")
    .replace(/(?<!\p{L})(?:w5cmu\]n|wi\u0332cmuɛn|wi\u0332cmuɔ\u0332n)(?!\p{L})/gu, "wi\u0332cmuɔ\u0332n")
    .replace(/(?<!\p{L})(?:gu\]rn5|guɛrni\u0332|guɔ\u0331rni\u0332)(?!\p{L})/gu, "guɔ\u0331rni\u0332")
    .replace(/(?<!\p{L})(?:\{uank\]|\{uankɛ|ŋuankɛ)(?!\p{L})/gu, "ŋuankɛ")
    .replace(/(?<!\p{L})(?:F11ck\u0060|Fa\u0332a\u0332ckä|Ɣa\u0332a\u0332ckä)(?!\p{L})/gu, "Ɣa\u0332a\u0332ckä")
    .replace(/(?<!\p{L})(?:\{,ak|ŋɔak)(?!\p{L})/gu, "ŋɔak")
    .replace(/(?<!\p{L})(?:f77r\u0060|fo\u0332o\u0332rä|ɣo\u0332o\u0332rä)(?!\p{L})/gu, "ɣo\u0332o\u0332rä")
    .replace(/(?<!\p{L})(?:kuvvn5|kuɔ\u0332ɔ\u0332ni\u0332|kuɛɛni\u0332)(?!\p{L})/gu, "kuɛɛni\u0332")
    .replace(/(?<!\p{L})(?:d\]\]divn|dɛɛdiɛn|dɔ\u0331ɔ\u0331diɛn)(?!\p{L})/gu, "dɔ\u0331ɔ\u0331diɛn")
    .replace(/(?<!\p{L})(?:f1cdv|fa\u0332cdɛ|ɣa\u0332cdɛ)(?!\p{L})/gu, "ɣa\u0332cdɛ")
    .replace(/(?<!\p{L})(?:f11cksn|fa\u0332a\u0332ckɔn|ɣa\u0332a\u0332ckɔn)(?!\p{L})/gu, "ɣa\u0332a\u0332ckɔn")
    .replace(/(?<!\p{L})(?:cu\]p|cuɛp|cuɔ\u0331p)(?!\p{L})/gu, "cuɔ\u0331p")
    .replace(/(?<!\p{L})(?:k\]n|kɛn|kɔ\u0331n)(?!\p{L})/gu, "kɛn")
    .replace(/(?<!\p{L})(?:Divrv|Diɛrɔ\u0332|Diɛrɛ)(?!\p{L})/gu, "Diɛrɛ")
    .replace(/(?<!\p{L})(?:wurv|wurɔ\u0332|wurɛ)(?!\p{L})/gu, "wurɛ")
    .replace(/(?<!\p{L})(?:ivrv|diɛrɔ\u0332|diɛrɛ)(?!\p{L})/gu, "diɛrɛ")
    .replace(/(?<!\p{L})(?:Carv|Carɔ\u0332|Carɛ)(?!\p{L})/gu, "Carɛ")
    .replace(/(?<!\p{L})(?:r\]\]dan|rɛɛdan|rɔ\u0331ɔ\u0331dan)(?!\p{L})/gu, "rɔ\u0331ɔ\u0331dan")
    .replace(/(?<!\p{L})(?:xarv|ŋar(?:v|ɔ\u0332|ɛ))(?!\p{L})/gu, "ŋarɛ")
    .replace(/(?<!\p{L})(?:Ku\]ndhu\]\]r5|Kuɛndhu(?:ɔ\u0332ɔ\u0332|ɛɛ)ri\u0332|Kuɔ\u0331ndhuɔ\u0332ɔ\u0332ri\u0332)(?!\p{L})/gu, "Kuɔ\u0331ndhuɔ\u0332ɔ\u0332ri\u0332")
    .replace(/(?<!\p{L})(?:kssrv|kɔɔrɔ\u0332|kɔɔrɛ)(?=$|[\s\p{P}])/gu, "kɔɔrɛ")
    .replace(/(?<!\p{L})(?:Jvi-ksp|Jvi-kɔp|Jɛi-kɔp)(?=$|[\s\p{P}])/gu, "Jɛi-kɔp")
    .replace(/(?<!\p{L})(?:l\]\]|lɛɛ|lɔ\u0331ɔ\u0331)(?=$|[\s\p{P}])/gu, "lɔ\u0331ɔ\u0331")
    .replace(/(?<!\p{L})(?:y577n5|y5o\u0332o\u0332ni\u0332|yi\u0332o\u0332o\u0332ni\u0332)(?=$|[\s\p{P}])/gu, "yi\u0332o\u0332o\u0332ni\u0332")
    .replace(/(?<!\p{L})(?:c56t|c5öt|ci\u0332öt)(?=$|[\s\p{P}])/gu, "ci\u0332öt")
    .replace(/(?<!\p{L})(?:laarv|laarɔ\u0332|laarɛ)(?=$|[\s\p{P}])/gu, "laarɛ")
    .replace(/(?<!\p{L})(?:K2rv|Kërɔ\u0332|Kërɛ)(?=$|[\s\p{P}])/gu, "Kërɛ")
    .replace(/(?<!\p{L})(?:ŋuɔ\u0332ɔ\u0332tädu|ŋuɛɛtädu)(?=$|[\s\p{P}])/gu, "ŋuɛɛtädu")
    .replace(/(?<!\p{L})(?:ŋuɔ\u0332ɔ\u0332t|ŋuɛɛt)(?=$|[\s\p{P}])/gu, "ŋuɛɛt")
    .replace(/(?<!\p{L})(?:car\]|carɔ\u0332|carɛ)(?=$|[\s\p{P}])/gu, "carɛ")
    .replace(/(?<!\p{L})(?:äɔam|ɣɔam)(?=$|[\s\p{P}])/gu, "ɣɔam")
    .replace(/(?<!\p{L})(?:Dhɔɔrɔ\u0332|Dhɔɔrɛ)(?=$|[\s\p{P}])/gu, "Dhɔɔrɛ")
    .replace(/(?<!\p{L})(?:buɛn|buɔ\u0331n)(?=$|[\s\p{P}])/gu, "buɔ\u0331n")
    .replace(/(?<!\p{L})(?:Dɛdiɛn|Dɔ\u0331diɛn)(?=$|[\s\p{P}])/gu, "Dɔ\u0331diɛn")
    .replace(/(?<!\p{L})(?:thɛŋi\u0332|thɔ\u0331ŋi\u0332)(?=$|[\s\p{P}])/gu, "thɔ\u0331ŋi\u0332")
    .replace(/(?<!\p{L})(?:fɛa\u0332nɛ|ɣɔ\u0331a\u0332nɛ)(?=$|[\s\p{P}])/gu, "ɣɔ\u0331a\u0332nɛ")
    .replace(/(?<!\p{L})(?:dɛa\u0332kni|dɔ\u0331a\u0332kni)(?=$|[\s\p{P}])/gu, "dɔ\u0331a\u0332kni")
    .replace(/(?<!\p{L})(?:gɛk|gɔ\u0331k)(?=$|[\s\p{P}])/gu, "gɔ\u0331k")
    .replace(/(?<!\p{L})(?:cuɛpda|cuɔ\u0331pda)(?=$|[\s\p{P}])/gu, "cuɔ\u0331pda")
    .replace(/(?<!\p{L})(?:kuɔ\u0332ɔ\u0332li\u0332|kuɛɛli\u0332)(?=$|[\s\p{P}])/gu, "kuɛɛli\u0332")
    .replace(/(?<!\p{L})(?:ŋuɔ\u0332ɔ\u0332tädiɛn|ŋuɛɛtädiɛn)(?=$|[\s\p{P}])/gu, "ŋuɛɛtädiɛn")
    .replace(/(?<!\p{L})(?:Fëy|Ɣëy)(?=$|[\s\p{P}])/gu, "Ɣëy")
    .replace(/(?<!\p{L})(?:Cuɛŋ|Cuɔ\u0331ŋ)(?=$|[\s\p{P}])/gu, "Cuɔ\u0331ŋ")
    .normalize("NFC")
    .replace(/(?<!\p{L})Göör(?:ɔ\u0332|v|ɛ)(?=$|[\s\p{P}])/gu, "Göörɛ")
    .replace(/(?<!\p{L})(?:Gu\]k|Guɔ\u0332k|Guɛk)(?=$|[\s\p{P}])/gu, "Guɛk")
    .replace(/(?<!\p{L})(?:\u0060,a|äɔa|ɣɔa)(?=$|[\s\p{P}])/gu, "ɣɔa");
  return profile === "new"
    ? applyLearnedNewPdfCorrections(applyAdditionalPdfCorrections(source, corrected))
      .replace(/\uE000/gu, "ɣ")
    : corrected;
}

export function lastGraphemeLength(text) {
  if (!text) return 0;
  if (typeof Intl.Segmenter === "function") {
    const segments = [...new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(text)];
    return segments.at(-1)?.segment.length || 0;
  }
  const codePoints = Array.from(text);
  let start = codePoints.length - 1;
  while (start > 0 && combiningMarks.has(codePoints[start].codePointAt(0))) start -= 1;
  return codePoints.slice(start).join("").length;
}

import test from "node:test";
import assert from "node:assert/strict";
import { correctNuerText, lastGraphemeLength } from "../src/lib/unicode.js";

test("backspace length treats Nuer combining sequences as one character", () => {
  assert.equal(lastGraphemeLength("ɛ\u0332\u0308"), 3);
  assert.equal(lastGraphemeLength("a\u0332"), 2);
  assert.equal(lastGraphemeLength("Ë\u0331"), 2);
  assert.equal(lastGraphemeLength("ë\u0331"), 2);
  assert.equal(lastGraphemeLength("hello"), 1);
  assert.equal(lastGraphemeLength(""), 0);
});

test("Nuer PDF correction follows the rendered font glyphs and neighboring letters", () => {
  assert.equal(correctNuerText("In,"), "Inɔ");
  assert.equal(correctNuerText("yɛk"), "yɔ\u0331k");
  assert.equal(correctNuerText("y]k"), "yɔ\u0331k");
  assert.equal(correctNuerText("yɛc"), "yɔ\u0331c");
  assert.equal(correctNuerText("y]c"), "yɔ\u0331c");
  assert.equal(correctNuerText("kɔɔrɔ\u0332"), "kɔɔrɛ");
  assert.equal(correctNuerText("kssrv"), "kɔɔrɛ");
  assert.equal(correctNuerText("Jvi-kɔp"), "Jɛi-kɔp");
  assert.equal(correctNuerText("Jvi-ksp"), "Jɛi-kɔp");
  assert.equal(correctNuerText("lɛɛ"), "lɔ\u0331ɔ\u0331");
  assert.equal(correctNuerText("l]]"), "lɔ\u0331ɔ\u0331");
  assert.equal(correctNuerText("y577n5"), "yi\u0332o\u0332o\u0332ni\u0332");
  assert.equal(correctNuerText("y5o\u0332o\u0332ni\u0332"), "yi\u0332o\u0332o\u0332ni\u0332");
  assert.equal(correctNuerText("c56t"), "ci\u0332öt");
  assert.equal(correctNuerText("c5öt"), "ci\u0332öt");
  assert.equal(correctNuerText("laarv"), "laarɛ");
  assert.equal(correctNuerText("laarɔ\u0332"), "laarɛ");
  assert.equal(correctNuerText("K2rv"), "Kërɛ");
  assert.equal(correctNuerText("Kërɔ\u0332"), "Kërɛ");
  assert.equal(correctNuerText("[u]]t=adu"), "ŋuɛɛtädu");
  assert.equal(correctNuerText("[u]]t"), "ŋuɛɛt");
  assert.equal(correctNuerText("ŋuɔ\u0332ɔ\u0332tädu"), "ŋuɛɛtädu");
  assert.equal(correctNuerText("ŋuɔ\u0332ɔ\u0332t"), "ŋuɛɛt");
  assert.equal(correctNuerText("car]"), "carɛ");
  assert.equal(correctNuerText("carɔ\u0332"), "carɛ");
  assert.equal(correctNuerText("`,am"), "ɣɔam");
  assert.equal(correctNuerText("äɔam"), "ɣɔam");
  assert.equal(correctNuerText("Dh,,r]"), "Dhɔɔrɛ");
  assert.equal(correctNuerText("Dhɔɔrɔ\u0332"), "Dhɔɔrɛ");
  assert.equal(correctNuerText("bu]n"), "buɔ\u0331n");
  assert.equal(correctNuerText("buɛn"), "buɔ\u0331n");
  assert.equal(correctNuerText("D]divn"), "Dɔ\u0331diɛn");
  assert.equal(correctNuerText("Dɛdiɛn"), "Dɔ\u0331diɛn");
  assert.equal(correctNuerText("th]x5"), "thɔ\u0331ŋi\u0332");
  assert.equal(correctNuerText("thɛŋi\u0332"), "thɔ\u0331ŋi\u0332");
  assert.equal(correctNuerText("f]1nv"), "ɣɔ\u0331a\u0332nɛ");
  assert.equal(correctNuerText("fɛa\u0332nɛ"), "ɣɔ\u0331a\u0332nɛ");
  assert.equal(correctNuerText("d]1kni"), "dɔ\u0331a\u0332kni");
  assert.equal(correctNuerText("dɛa\u0332kni"), "dɔ\u0331a\u0332kni");
  assert.equal(correctNuerText("g]k"), "gɔ\u0331k");
  assert.equal(correctNuerText("gɛk"), "gɔ\u0331k");
  assert.equal(correctNuerText("cu]pda"), "cuɔ\u0331pda");
  assert.equal(correctNuerText("cuɛpda"), "cuɔ\u0331pda");
  assert.equal(correctNuerText("kuvvl5"), "kuɛɛli\u0332");
  assert.equal(correctNuerText("kuɔ\u0332ɔ\u0332li\u0332"), "kuɛɛli\u0332");
  assert.equal(correctNuerText("xuvvt`divn"), "ŋuɛɛtädiɛn");
  assert.equal(correctNuerText("ŋuɔ\u0332ɔ\u0332tädiɛn"), "ŋuɛɛtädiɛn");
  assert.equal(correctNuerText("F2y"), "Ɣëy");
  assert.equal(correctNuerText("Fëy"), "Ɣëy");
  assert.equal(correctNuerText("Cu]x"), "Cuɔ\u0331ŋ");
  assert.equal(correctNuerText("Cuɛŋ"), "Cuɔ\u0331ŋ");
  assert.equal(correctNuerText("Cäxlɛŋä"), "Cäŋlɔ\u0331ŋä");
  assert.equal(correctNuerText("C`xl]x`"), "Cäŋlɔ\u0331ŋä");
  assert.equal(correctNuerText("kɛkiɛn"), "kɔ\u0331kiɛn");
  assert.equal(correctNuerText("k]kivn"), "kɔ\u0331kiɛn");
  assert.equal(correctNuerText("Buɛlɛ"), "Buɔ\u0331lɛ");
  assert.equal(correctNuerText("Bu]lv"), "Buɔ\u0331lɛ");
  assert.equal(correctNuerText("tɛa\u0332c"), "tɔ\u0331a\u0332c");
  assert.equal(correctNuerText("t]1c"), "tɔ\u0331a\u0332c");
  assert.equal(correctNuerText("wäxkiɛn"), "wäŋkiɛn");
  assert.equal(correctNuerText("w\u0060xkivn"), "wäŋkiɛn");
  assert.equal(correctNuerText("diɛɛrɔ\u0332"), "diɛɛrɛ");
  assert.equal(correctNuerText("divvrv"), "diɛɛrɛ");
  assert.equal(correctNuerText("Cvi-ta\u0332n"), "Cɛi-ta\u0332n");
  assert.equal(correctNuerText("Cvi-t1n"), "Cɛi-ta\u0332n");
  assert.equal(correctNuerText("diɛɛrɛ"), "diɛɛrɛ");
  assert.equal(correctNuerText("Cɛi-ta\u0332n"), "Cɛi-ta\u0332n");
  assert.equal(correctNuerText("Kɛkä"), "Kɔ\u0331kä");
  assert.equal(correctNuerText("K]k\u0060"), "Kɔ\u0331kä");
  assert.equal(correctNuerText("Tɛɛcɛ"), "Tɔ\u0331ɔ\u0331cɛ");
  assert.equal(correctNuerText("T]]cv"), "Tɔ\u0331ɔ\u0331cɛ");
  assert.equal(correctNuerText("Kɛa\u0332a\u0332kdɛ"), "Kɔ\u0331a\u0332a\u0332kdɛ");
  assert.equal(correctNuerText("K]11kdv"), "Kɔ\u0331a\u0332a\u0332kdɛ");
  assert.equal(correctNuerText("Kɔ\u0331kä"), "Kɔ\u0331kä");
  assert.equal(correctNuerText("Tɔ\u0331ɔ\u0331cɛ"), "Tɔ\u0331ɔ\u0331cɛ");
  assert.equal(correctNuerText("Kɔ\u0331a\u0332a\u0332kdɛ"), "Kɔ\u0331a\u0332a\u0332kdɛ");
  assert.equal(correctNuerText("dɛɛ"), "dɔ\u0331ɔ\u0331");
  assert.equal(correctNuerText("d]]"), "dɔ\u0331ɔ\u0331");
  assert.equal(correctNuerText("Guɔ\u0332cnɛ"), "Guɛcnɛ");
  assert.equal(correctNuerText("Guvcnv"), "Guɛcnɛ");
  assert.equal(correctNuerText("lɛɛŋ"), "lɔ\u0331ɔ\u0331ŋ");
  assert.equal(correctNuerText("l]]x"), "lɔ\u0331ɔ\u0331ŋ");
  assert.equal(correctNuerText("mɛrɔ\u0332"), "mɛrɛ");
  assert.equal(correctNuerText("mvrv"), "mɛrɛ");
  assert.equal(correctNuerText("mɛrɛ"), "mɛrɛ");
  assert.equal(correctNuerText("ciaxɔkä"), "ciaŋ,kä");
  assert.equal(correctNuerText("ciax"), "ciaŋ");
  assert.equal(correctNuerText("cuɛpdä"), "cuɔ\u0331pdä");
  assert.equal(correctNuerText("cu]pd`"), "cuɔ\u0331pdä");
  assert.equal(correctNuerText("duɛpda"), "duɔ\u0331pda");
  assert.equal(correctNuerText("du]pda"), "duɔ\u0331pda");
  assert.equal(correctNuerText("fɛndɛ"), "ɣɔ\u0331ndɛ");
  assert.equal(correctNuerText("f]ndv"), "ɣɔ\u0331ndɛ");
  assert.equal(correctNuerText("ru]p"), "ruɔ\u0331p");
  assert.equal(correctNuerText("ruɛp"), "ruɔ\u0331p");
  assert.equal(correctNuerText("pu]l"), "puɔ\u0331l");
  assert.equal(correctNuerText("puɛl"), "puɔ\u0331l");
  assert.equal(correctNuerText("f11ck`"), "ɣa\u0332a\u0332ckä");
  assert.equal(correctNuerText("ɣa\u0332a\u0332ckä"), "ɣa\u0332a\u0332ckä");
  assert.equal(correctNuerText("f11ckv"), "fa\u0332a\u0332ckɛ");
  assert.equal(correctNuerText("ɣa\u0332a\u0332ckɛ"), "fa\u0332a\u0332ckɛ");
  assert.equal(correctNuerText("fa\u0332a\u0332ckɛ"), "fa\u0332a\u0332ckɛ");
  assert.equal(correctNuerText("t]11c"), "tɔ\u0331a\u0332a\u0332c");
  assert.equal(correctNuerText("tɛa\u0332a\u0332c"), "tɔ\u0331a\u0332a\u0332c");
  assert.equal(correctNuerText("f]]k"), "ɣɔ\u0331ɔ\u0331k");
  assert.equal(correctNuerText("fɛɛk"), "ɣɔ\u0331ɔ\u0331k");
  assert.equal(correctNuerText("r]]divn"), "rɔ\u0331ɔ\u0331diɛn");
  assert.equal(correctNuerText("rɛɛdiɛn"), "rɔ\u0331ɔ\u0331diɛn");
  assert.equal(correctNuerText("J@in m=e=e"), "Ji\u0332n mëë");
  assert.equal(correctNuerText("L@ony Th@in"), "Lo\u0332ny Thi\u0332n");
  assert.equal(correctNuerText("k=a J]n u]n [,aani"), "kä Jɛn uɛn ŋɔaani");
  assert.equal(correctNuerText("Liakv Kuoth in l7ny puth diaal th5n."), "Liakɛ Kuoth in lo\u0332ny puth diaal thi\u0332n.");
  assert.equal(correctNuerText("Liakv Jv yvn j5 wiecmu]n diaal. Jv yvn j5 r77l Gu1n, kv Yi22 In Gsaa."), "Liakɛ Jɛ yɛn ji\u0332 wiecmuɔ\u0331n diaal. Jɛ yɛn ji\u0332 ro\u0332o\u0332l Gua\u0332n, kɛ Yiëë In Gɔaa.");
  assert.equal(correctNuerText("Ax Gssydu V D22-b5d K0k"), "Aŋ Gɔɔydu Ɛ Dëë-bi\u0332d Kɛ̈k");
  assert.equal(correctNuerText("k!n k%t k=th"), "kA\u0332n kI\u0332t kɛ\u0332th");
  assert.equal(correctNuerText("kɛ]liw k]]liw kɛnɛ thiɛl ]"), "kɛɛliw kɛɛliw kɛnɛ thiɛl ɛ");
  assert.equal(correctNuerText("Bol Th,,t Ku,th A`` pu,ny piny> Cu[ku k@,n"), "Bol Thɔɔt Kuɔth Aää puɔny piny, Cuŋku kɔ\u0332n");
  assert.equal(correctNuerText("u@,n"), "uɔ\u0332n");
  assert.equal(correctNuerText("rɔ\u0332[ no\u0332o\u0332[ gää["), "rɔ\u0332ŋ no\u0332o\u0332ŋ gääŋ");
  assert.equal(correctNuerText("ɣä> li\u0332w> A-dam> ɣ,w"), "ɣä, li\u0332w, A-dam, ɣɔw");
  assert.equal(correctNuerText("~,w"), "Ɣɔw");
  assert.equal(correctNuerText("~,aadu"), "Ɣɔaadu");
  assert.equal(correctNuerText("Y522"), "Yi\u0332ëë");
  assert.equal(correctNuerText("g]wkv"), "gɔ\u0332wkɛ");
  assert.equal(correctNuerText("g]w"), "gɔ\u0332w");
  assert.equal(correctNuerText("t]]c"), "tɔ\u0332ɔ\u0332c");
  assert.equal(correctNuerText("ny]]th"), "nyɔ\u0332ɔ\u0332th");
  assert.equal(correctNuerText("x]aak"), "ŋɔ\u0332aak");
  assert.equal(correctNuerText("x]th"), "ŋɔ\u0332th");
  assert.equal(correctNuerText("F]]n"), "ɣɔ\u0332ɔ\u0332n");
  assert.equal(correctNuerText("derv"), "derɛ");
  assert.equal(correctNuerText("kuvvn"), "kuɛɛn");
  assert.equal(correctNuerText("du]pdv"), "duɔ\u0332pdɛ");
  assert.equal(correctNuerText("t]]wv"), "tɔ\u0332ɔ\u0332wɛ");
  assert.equal(correctNuerText("k]k`"), "kɔ\u0332kä");
  assert.equal(correctNuerText("f11cd`"), "ɣa\u0332a\u0332cdä");
  assert.equal(correctNuerText("cu]x`"), "cuɔ\u0332ŋä");
  assert.equal(correctNuerText("wicmu]n"), "wicmuɔ\u0331n");
  assert.equal(correctNuerText("nhial,v"), "nhial,ɛ");
  assert.equal(correctNuerText("l]1x"), "lɔ\u0332a\u0332ŋ");
  assert.equal(correctNuerText("Y]]x"), "Yɔ\u0332ɔ\u0332ŋ");
  assert.equal(correctNuerText("yusrv"), "yuɔrɛ");
  assert.equal(correctNuerText("l]x`"), "lɔ\u0332ŋä");
  assert.equal(correctNuerText("cuarv"), "cuarɛ");
  assert.equal(correctNuerText("t]1w`"), "tɔ\u0332a\u0332wä");
  assert.equal(correctNuerText("Bu]l`du"), "Buɔ\u0332lädu");
  assert.equal(correctNuerText("~=an"), "Ɣän");
  assert.equal(correctNuerText("^"), "Ö");
  assert.equal(correctNuerText("b]m"), "bɔ\u0332m");
  assert.equal(correctNuerText("aä\u0332"), "a\u0332ɣ");
  assert.equal(correctNuerText("a@`"), "a\u0332ɣ");
  assert.equal(correctNuerText("R, r, }"), "Rɔ rɔ Ɛ");
  assert.equal(correctNuerText("Ruathdɛ\u0332ɛɛ\u0332ɛl tɛ\u0332ɛth-lɔac"), "Ruathdɛ\u0308ɛ\u0308l tɛ\u0308th-lɔac");
  assert.equal(correctNuerText("r@@@@@@ɔ\u0332\u0332ŋni"), "rɔ\u0332ŋni");
  assert.equal(correctNuerText("föö ks kɣn kɣmni\u0332ks"), "Ɣöö kɔ kän kämni\u0332kɔ");
  assert.equal(correctNuerText("föö "), "Ɣöö ");
  assert.equal(correctNuerText("f66"), "Ɣöö");
  assert.equal(correctNuerText("f6"), "ɣö");
  assert.equal(correctNuerText("la\u0332ŋks vi\u0332 Kuɣr pɣli\u0332ks 5kɣ dueerks"), "la\u0332ŋkɔ ɛi\u0332 Kuär päli\u0332kɔ\u0332 i\u0332kä dueerkɔ");
  assert.equal(correctNuerText("pɣliksi\u0332kɣ"), "pälikɔi\u0332kä");
  assert.equal(correctNuerText("ɣ,aa"), "ɣɔaa");
  assert.equal(correctNuerText("KƐ\u0332ɛk"), "KƐ\u0308k");
  assert.equal(correctNuerText("t==ɛthlɔac tɛ\u0332ɛthlɔac tɛ\u0332ɛɛ\u0332thlɔac"), "tɛ\u0308thlɔac tɛ\u0308thlɔac tɛ\u0308thlɔac");
  assert.equal(correctNuerText(" ɛm,>"), " ɛmɔ,");
  assert.equal(correctNuerText("xë"), "x2");
  assert.equal(correctNuerText("x2r"), "ŋër");
  assert.equal(correctNuerText("%"), "I\u0332");
  assert.equal(correctNuerText("Xë"), "X2");
  assert.equal(correctNuerText("X2"), "X2");
  assert.equal(correctNuerText("Fɣn lscdɣ lɣtɛ fɣ Bay-bolɣ"), "Ɣän lɔcdä lätɛ Ɣä Bay-bolä");
  assert.equal(correctNuerText("nhsk nhskɛ nhökdɣ Cɣŋ"), "nhɔk nhɔkɛ nhökdä Cäŋ");
  assert.equal(correctNuerText("wi\u0332cdɣ fsw guɣth livxɣ Jswdɛ kɣrsa"), "wi\u0332cdä Ɣɔw guäth liɛŋä Jɔwdɛ kärɔa");
  assert.equal(correctNuerText("wuɛt fƔ v xa\u0332cɣ i\u0332ns 5 22 no\u0332o\u0332x"), "wuɔ\u0332t Ɣä ɛ ŋa\u0332cä i\u0332nɔ i\u0332 ëë ");
  assert.equal(correctNuerText("cie\u0332x"), "cie\u0332ŋ");
  assert.equal(correctNuerText("word, next"), "word, next");
  assert.equal(correctNuerText("word@mark"), "word@mark");
  assert.equal(correctNuerText("Ku=o=oth"), "Kuööth");
  assert.equal(correctNuerText(" l=o=o "), " löö ");
  assert.equal(correctNuerText("ε ӧ ~"), "ε ӧ ~");
  assert.equal(correctNuerText("love and section 2"), "love and section 2");
  assert.equal(correctNuerText("Kuoth\u034F"), "Kuoth");
});

test("far uses the Nuer ɣ glyph and remains stable", () => {
  assert.equal(correctNuerText("far"), "ɣar");
  assert.equal(correctNuerText("ɣar"), "ɣar");
  assert.equal(correctNuerText("Far"), "Ɣar");
  assert.equal(correctNuerText("afar"), "afar");
});

test("εlɛη uses the reviewed Nuer spelling", () => {
  assert.equal(correctNuerText("εl]η"), "εlɔ\u0331η");
  assert.equal(correctNuerText("εlɛη"), "εlɔ\u0331η");
  assert.equal(correctNuerText("εlɔ\u0331η"), "εlɔ\u0331η");
});

test("g]r uses the reviewed gɛr spelling", () => {
  assert.equal(correctNuerText("g]r"), "gɛr");
  assert.equal(correctNuerText("gɔ\u0331r"), "gɛr");
  assert.equal(correctNuerText("gɛr"), "gɛr");
});

test("new user-reviewed Ku and ŋar spellings remain stable", () => {
  const kuExamples = [
    ["Ku]ndhu]]r5", "Kuɔ\u0331ndhuɔ\u0332ɔ\u0332ri\u0332"],
    ["Kuɛndhuɔ\u0332ɔ\u0332ri\u0332", "Kuɔ\u0331ndhuɔ\u0332ɔ\u0332ri\u0332"],
    ["Kuɔ\u0331ndhuɔ\u0332ɔ\u0332ri\u0332", "Kuɔ\u0331ndhuɔ\u0332ɔ\u0332ri\u0332"],
  ];
  const ngarExamples = [
    ["xarv", "ŋarɛ"],
    ["ŋarv", "ŋarɛ"],
    ["ŋarɔ\u0332", "ŋarɛ"],
    ["ŋarɛ", "ŋarɛ"],
  ];

  for (const [source, expected] of [...kuExamples, ...ngarExamples]) {
    assert.equal(correctNuerText(source), expected, source);
    assert.equal(correctNuerText(expected), expected, `re-correcting ${source}`);
  }
});

test("reviewed ɔ̱ and ɛ spellings survive every PDF fallback", () => {
  const examples = [
    ["Cu]x\u0060", "Cuɔ\u0331ŋä"],
    ["Cuɛŋä", "Cuɔ\u0331ŋä"],
    ["Cuɔ\u0331ŋä", "Cuɔ\u0331ŋä"],
    ["lar]", "larɛ"],
    ["larɔ\u0332", "larɛ"],
    ["larɛ", "larɛ"],
    [" L]x\u0060", " Lɔ\u0331ŋä"],
    ["Lɛŋä", "Lɔ\u0331ŋä"],
    ["Lɔ\u0331ŋä", "Lɔ\u0331ŋä"],
    ["l]]xn5", "lɔ\u0331ɔ\u0331ŋni\u0332"],
    ["lɛɛŋni\u0332", "lɔ\u0331ɔ\u0331ŋni\u0332"],
    ["lɔ\u0331ɔ\u0331ŋni\u0332", "lɔ\u0331ɔ\u0331ŋni\u0332"],
    ["j56k", "ji\u0332ök"],
    ["j5ök", "ji\u0332ök"],
    ["ji\u0332ök", "ji\u0332ök"],
    ["r]]dun", "rɔ\u0331ɔ\u0331dun"],
    ["rɛɛdun", "rɔ\u0331ɔ\u0331dun"],
    ["rɔ\u0331ɔ\u0331dun", "rɔ\u0331ɔ\u0331dun"],
    ["du]pn5", "duɔ\u0331pni\u0332"],
    ["duɛpni\u0332", "duɔ\u0331pni\u0332"],
    ["duɔ\u0331pni\u0332", "duɔ\u0331pni\u0332"],
    ["xuvth", "ŋuɛth"],
    ["ŋuɔ\u0332th", "ŋuɛth"],
    ["ŋuɛth", "ŋuɛth"],
    ["f]1nkv", "ɣɔ\u0331a\u0332nkɛ"],
    ["fɛa\u0332nkɛ", "ɣɔ\u0331a\u0332nkɛ"],
    ["ɣɔ\u0331a\u0332nkɛ", "ɣɔ\u0331a\u0332nkɛ"],
    ["Du]pdv", "Duɔ\u0331pdɛ"],
    ["Duɛpdɛ", "Duɔ\u0331pdɛ"],
    ["Duɔ\u0331pdɛ", "Duɔ\u0331pdɛ"],
    ["k`r]", "kärɔ\u0332"],
    ["kärɛ", "kärɔ\u0332"],
    ["kärɔ\u0332", "kärɔ\u0332"],
    ["thu]]k", "thuɔ\u0331ɔ\u0331k"],
    ["thuɔ\u0331ɛk", "thuɔ\u0331ɔ\u0331k"],
    ["thuɔ\u0331ɔ\u0331k", "thuɔ\u0331ɔ\u0331k"],
    ["D]x", "Dɔ\u0331ŋ"],
    ["Dɛŋ", "Dɔ\u0331ŋ"],
    ["Dɔ\u0331ŋ", "Dɔ\u0331ŋ"],
    ["w`xku", "wäŋku"],
    ["wäxku", "wäŋku"],
    ["wäŋku", "wäŋku"],
    ["G6rv", "Görɛ"],
    ["Görɔ\u0332", "Görɛ"],
    ["Görɛ", "Görɛ"],
    ["G66rv", "Göörɛ"],
    ["Göörɔ\u0332", "Göörɛ"],
    ["Göörɛ", "Göörɛ"],
    ["Laarv", "Laarɛ"],
    ["Laarɔ\u0332", "Laarɛ"],
    ["Laarɛ", "Laarɛ"],
    ["du]lv", "duɔlɛ"],
    ["duɛlɛ", "duɔlɛ"],
    ["duɔlɛ", "duɔlɛ"],
    ["F]11nkv", "Ɣɔ\u0331a\u0332a\u0332nkɛ"],
    ["Fɛa\u0332a\u0332nkɛ", "Ɣɔ\u0331a\u0332a\u0332nkɛ"],
    ["Ɣɔ\u0331a\u0332a\u0332nkɛ", "Ɣɔ\u0331a\u0332a\u0332nkɛ"],
    ["f]11nkv", "ɣɔ\u0331a\u0332a\u0332nkɛ"],
    ["fɛa\u0332a\u0332nkɛ", "ɣɔ\u0331a\u0332a\u0332nkɛ"],
    ["ɣɔ\u0331a\u0332a\u0332nkɛ", "ɣɔ\u0331a\u0332a\u0332nkɛ"],
    ["guvcnv", "guɛcnɛ"],
    ["guɔ\u0332cnɛ", "guɛcnɛ"],
    ["guɛcnɛ", "guɛcnɛ"],
    ["Vf\u0060n", "Ɛɣän"],
    ["Ɛfän", "Ɛɣän"],
    ["Ɛɣän", "Ɛɣän"],
    ["w5ecmu]n", "wi\u0332ecmuɔ\u0332n"],
    ["wi\u0332ecmuɛn", "wi\u0332ecmuɔ\u0332n"],
    ["wi\u0332ecmuɔ\u0332n", "wi\u0332ecmuɔ\u0332n"],
    ["w5cmu]n", "wi\u0332cmuɔ\u0332n"],
    ["wi\u0332cmuɛn", "wi\u0332cmuɔ\u0332n"],
    ["wi\u0332cmuɔ\u0332n", "wi\u0332cmuɔ\u0332n"],
    ["gu]rn5", "guɔ\u0331rni\u0332"],
    ["guɛrni\u0332", "guɔ\u0331rni\u0332"],
    ["guɔ\u0331rni\u0332", "guɔ\u0331rni\u0332"],
    ["{uank]", "ŋuankɛ"],
    ["{uankɛ", "ŋuankɛ"],
    ["ŋuankɛ", "ŋuankɛ"],
    ["F11ck\u0060", "Ɣa\u0332a\u0332ckä"],
    ["Fa\u0332a\u0332ckä", "Ɣa\u0332a\u0332ckä"],
    ["Ɣa\u0332a\u0332ckä", "Ɣa\u0332a\u0332ckä"],
    ["{,ak", "ŋɔak"],
    ["ŋɔak", "ŋɔak"],
    ["f77r\u0060", "ɣo\u0332o\u0332rä"],
    ["fo\u0332o\u0332rä", "ɣo\u0332o\u0332rä"],
    ["ɣo\u0332o\u0332rä", "ɣo\u0332o\u0332rä"],
    ["kuvvn5", "kuɛɛni\u0332"],
    ["kuɔ\u0332ɔ\u0332ni\u0332", "kuɛɛni\u0332"],
    ["kuɛɛni\u0332", "kuɛɛni\u0332"],
    ["d]]divn", "dɔ\u0331ɔ\u0331diɛn"],
    ["dɛɛdiɛn", "dɔ\u0331ɔ\u0331diɛn"],
    ["dɔ\u0331ɔ\u0331diɛn", "dɔ\u0331ɔ\u0331diɛn"],
    ["f1cdv", "ɣa\u0332cdɛ"],
    ["fa\u0332cdɛ", "ɣa\u0332cdɛ"],
    ["ɣa\u0332cdɛ", "ɣa\u0332cdɛ"],
    ["f11cksn", "ɣa\u0332a\u0332ckɔn"],
    ["fa\u0332a\u0332ckɔn", "ɣa\u0332a\u0332ckɔn"],
    ["ɣa\u0332a\u0332ckɔn", "ɣa\u0332a\u0332ckɔn"],
    ["cu]p", "cuɔ\u0331p"],
    ["cuɛp", "cuɔ\u0331p"],
    ["cuɔ\u0331p", "cuɔ\u0331p"],
    ["k]n", "kɛn"],
    ["kɛn", "kɛn"],
    ["kɔ\u0331n", "kɛn"],
    ["Divrv", "Diɛrɛ"],
    ["Diɛrɔ\u0332", "Diɛrɛ"],
    ["Diɛrɛ", "Diɛrɛ"],
    ["ivrv", "diɛrɛ"],
    ["diɛrɔ\u0332", "diɛrɛ"],
    ["diɛrɛ", "diɛrɛ"],
    ["Carv", "Carɛ"],
    ["Carɔ\u0332", "Carɛ"],
    ["Carɛ", "Carɛ"],
    ["wurv", "wurɛ"],
    ["wurɔ\u0332", "wurɛ"],
    ["wurɛ", "wurɛ"],
    ["r]]dan", "rɔ\u0331ɔ\u0331dan"],
    ["rɛɛdan", "rɔ\u0331ɔ\u0331dan"],
    ["rɔ\u0331ɔ\u0331dan", "rɔ\u0331ɔ\u0331dan"],
  ];

  for (const [source, expected] of examples) {
    assert.equal(correctNuerText(source), expected, source);
    assert.equal(correctNuerText(expected), expected, `re-correcting ${source}`);
  }
});

test("k, bu, and wi PDF aliases preserve their reviewed spellings", () => {
  const examples = [
    ["k]m", "kɔ\u0331m"],
    ["kɛm", "kɔ\u0331m"],
    ["kɔ\u0331m", "kɔ\u0331m"],
    ["bu]lv", "buɔ\u0331lɛ"],
    ["buɛlɛ", "buɔ\u0331lɛ"],
    ["buɔ\u0331lɛ", "buɔ\u0331lɛ"],
    ["w55m]n", "wi\u0332i\u0332mɔ\u0331n"],
    ["wi\u0332i\u0332mɛn", "wi\u0332i\u0332mɔ\u0331n"],
    ["wi\u0332i\u0332mɔ\u0331n", "wi\u0332i\u0332mɔ\u0331n"],
  ];

  for (const [source, expected] of examples) {
    assert.equal(correctNuerText(source), expected, source);
    assert.equal(correctNuerText(expected), expected, `re-correcting ${source}`);
  }
});

test("Thu]]ku and W`xku aliases preserve their reviewed spellings", () => {
  const examples = [
    ["Thu]]ku", "Thuɔ\u0331ɔ\u0331ku"],
    ["Thuɔ\u0331ɛku", "Thuɔ\u0331ɔ\u0331ku"],
    ["Thuɛɛku", "Thuɔ\u0331ɔ\u0331ku"],
    ["Thuɔ\u0331ɔ\u0331ku", "Thuɔ\u0331ɔ\u0331ku"],
    ["W`xku", "Wäŋku"],
    ["Wäxku", "Wäŋku"],
    ["Wäŋku", "Wäŋku"],
  ];

  for (const [source, expected] of examples) {
    assert.equal(correctNuerText(source), expected, source);
    assert.equal(correctNuerText(expected), expected, `re-correcting ${source}`);
  }
});

test("correction preview preserves contextual ɔ glyphs in reported words", () => {
  const examples = [
    ["J]]r", "Jɔ\u0331ɔ\u0331r"],
    ["Jɛɛr", "Jɔ\u0331ɔ\u0331r"],
    ["Jɔ\u0331ɔ\u0331r", "Jɔ\u0331ɔ\u0331r"],
    ["du]r", "duɔ\u0331r"],
    ["duɛr", "duɔ\u0331r"],
    ["duɔ\u0331r", "duɔ\u0331r"],
    ["thu]l", "thuɔ\u0331l"],
    ["thuɛl", "thuɔ\u0331l"],
    ["thuɔ\u0331l", "thuɔ\u0331l"],
    ["G]]ku", "Gɔ\u0331ɔ\u0331ku"],
    ["Gɛɛku", "Gɔ\u0331ɔ\u0331ku"],
    ["Gɔ\u0331ɔ\u0331ku", "Gɔ\u0331ɔ\u0331ku"],
    ["t]t", "tɔ\u0331t"],
    ["tɛt", "tɔ\u0331t"],
    ["tɔ\u0331t", "tɔ\u0331t"],
    ["t]w", "tɔ\u0331w"],
    ["tɛw", "tɔ\u0331w"],
    ["tɔ\u0331w", "tɔ\u0331w"],
    ["g]]k", "gɔ\u0331ɔ\u0331k"],
    ["gɛɛk", "gɔ\u0331ɔ\u0331k"],
    ["gɔ\u0331ɔ\u0331k", "gɔ\u0331ɔ\u0331k"],
    ["Gu]rnv", "Guɔ\u0331rnɛ"],
    ["Guɛrnɛ", "Guɔ\u0331rnɛ"],
    ["Guɔ\u0331rnɛ", "Guɔ\u0331rnɛ"],
    ["l]x", "lɔ\u0331ŋ"],
    ["lɛŋ", "lɔ\u0331ŋ"],
    ["lɔ\u0331ŋ", "lɔ\u0331ŋ"],
    ["thu]x", "thuɔ\u0331ŋ"],
    ["thuɛŋ", "thuɔ\u0331ŋ"],
    ["thuɔ\u0331ŋ", "thuɔ\u0331ŋ"],
  ];

  for (const [source, expected] of examples) {
    const corrected = correctNuerText(source);
    assert.equal(corrected, expected, source);
    assert.equal(correctNuerText(corrected), expected, `re-correcting ${source}`);
  }
});

test("uppercase F PDF alias preserves the capital Ɣ and combining marks", () => {
  const expected = "Ɣa\u0332a\u0332c";

  for (const source of ["F11c", "Fa\u0332a\u0332c", expected]) {
    const corrected = correctNuerText(source);
    assert.equal(corrected, expected, source);
    assert.equal(correctNuerText(corrected), expected, `re-correcting ${source}`);
  }
});

test("correction preview repairs the wrapped Bäth-lë-ɣeem PDF name", () => {
  const expected = "Bäth-lë-ɣeem";
  const corrected = correctNuerText("B`th-l2\nfeem");

  assert.equal(corrected, expected);
  assert.equal(correctNuerText(corrected), expected);
});

test("F and di PDF aliases preserve the intended glyphs and combining marks", () => {
  const examples = [
    ["F5m", "Ɣi\u0332m"],
    ["Fi\u0332m", "Ɣi\u0332m"],
    ["Ɣi\u0332m", "Ɣi\u0332m"],
    ["f5m", "ɣi\u0332m"],
    ["fi\u0332m", "ɣi\u0332m"],
    ["ɣi\u0332m", "ɣi\u0332m"],
    ["di]]kdivn", "diɔ\u0331ɔ\u0331kdiɛn"],
    ["diɛɛkdiɛn", "diɔ\u0331ɔ\u0331kdiɛn"],
    ["diɔ\u0331ɔ\u0331kdiɛn", "diɔ\u0331ɔ\u0331kdiɛn"],
  ];

  for (const [source, expected] of examples) {
    const corrected = correctNuerText(source);
    assert.equal(corrected, expected, source);
    assert.equal(correctNuerText(corrected), expected, `re-correcting ${source}`);
  }
});

test("contextual PDF aliases preserve Cäŋlɔ̱ŋä and ŋuɔ̱l", () => {
  const examples = [
    ["C1xl]x`", "Cäŋlɔ\u0331ŋä"],
    ["C`xl]x`", "Cäŋlɔ\u0331ŋä"],
    ["Cäxlɛŋä", "Cäŋlɔ\u0331ŋä"],
    ["Cäŋlɔ\u0331ŋä", "Cäŋlɔ\u0331ŋä"],
    ["xu]l", "ŋuɔ\u0331l"],
    ["ŋuɛl", "ŋuɔ\u0331l"],
    ["ŋuɔ\u0331l", "ŋuɔ\u0331l"],
  ];

  for (const [source, expected] of examples) {
    const corrected = correctNuerText(source);
    assert.equal(corrected, expected, source);
    assert.equal(correctNuerText(corrected), expected, `re-correcting ${source}`);
  }
});

test("lowercase gu PDF alias preserves the reviewed guɛcɛ spelling", () => {
  const expected = "guɛcɛ";

  for (const source of ["guvcv", "guɔ\u0332cɛ", expected]) {
    const corrected = correctNuerText(source);
    assert.equal(corrected, expected, source);
    assert.equal(correctNuerText(corrected), expected, `re-correcting ${source}`);
  }
});

test("L]]d preview correction preserves Lɔ̱ɔ̱d", () => {
  const expected = "Lɔ\u0331ɔ\u0331d";

  for (const source of ["L]]d", "Lɛɛd", expected]) {
    const corrected = correctNuerText(source);
    assert.equal(corrected, expected, source);
    assert.equal(correctNuerText(corrected), expected, `re-correcting ${source}`);
  }
});

test("thu]l5 preview correction preserves thuɔ̱li̲", () => {
  const expected = "thuɔ\u0331li\u0332";

  for (const source of ["thu]l5", "thuɛli\u0332", expected]) {
    const corrected = correctNuerText(source);
    assert.equal(corrected, expected, source);
    assert.equal(correctNuerText(corrected), expected, `re-correcting ${source}`);
  }
});

test("Larv and l]]x aliases preserve their reviewed word spellings", () => {
  const examples = [
    ["Larv", "Larɛ"],
    ["Larɔ\u0332", "Larɛ"],
    ["Larɛ", "Larɛ"],
    ["l]]x`", "lɔ\u0331ɔ\u0331ŋä"],
    ["yɛɛŋä", "lɔ\u0331ɔ\u0331ŋä"],
    ["Liŋkɔ", "lɔ\u0331ɔ\u0331ŋä"],
    ["Lixkɔ", "lɔ\u0331ɔ\u0331ŋä"],
    ["lɔ\u0331ɔ\u0331ŋä", "lɔ\u0331ɔ\u0331ŋä"],
  ];

  for (const [source, expected] of examples) {
    const corrected = correctNuerText(source);
    assert.equal(corrected, expected, source);
    assert.equal(correctNuerText(corrected), expected, `re-correcting ${source}`);
  }
});

test("fsm alias preserves the reviewed ɣɔmä spelling", () => {
  const expected = "ɣɔmä";

  for (const source of ["fsm`", "fɛmä", expected]) {
    const corrected = correctNuerText(source);
    assert.equal(corrected, expected, source);
    assert.equal(correctNuerText(corrected), expected, `re-correcting ${source}`);
  }
});

test("{utk=a alias preserves the reviewed ŋutkä spelling", () => {
  const expected = "ŋutkä";

  for (const source of ["{utk=a", "{utkä", expected]) {
    const corrected = correctNuerText(source);
    assert.equal(corrected, expected, source);
    assert.equal(correctNuerText(corrected), expected, `re-correcting ${source}`);
  }
});

test("ɔ̲ɔ̲n and a̲a̲n aliases preserve the intended gamma forms", () => {
  const examples = [
    ["~@,@,n", "Ɣɔ\u0332ɔ\u0332n"],
    ["~ɔ\u0332ɔ\u0332n", "Ɣɔ\u0332ɔ\u0332n"],
    ["Ɣɔ\u0332ɔ\u0332n", "Ɣɔ\u0332ɔ\u0332n"],
    ["\u0060@,@,n", "ɣɔ\u0332ɔ\u0332n"],
    ["äɔ\u0332ɔ\u0332n", "ɣɔ\u0332ɔ\u0332n"],
    ["ɣɔ\u0332ɔ\u0332n", "ɣɔ\u0332ɔ\u0332n"],
    ["\u0060,@a@an", "ɣɔa\u0332a\u0332n"],
    ["äɔa\u0332a\u0332n", "ɣɔa\u0332a\u0332n"],
    ["ɣɔa\u0332a\u0332n", "ɣɔa\u0332a\u0332n"],
    ["\u0060=a", "ɣä"],
    ["ää", "ɣä"],
  ];

  for (const [source, expected] of examples) {
    const corrected = correctNuerText(source);
    assert.equal(corrected, expected, source);
    assert.equal(correctNuerText(corrected), expected, `re-correcting ${source}`);
  }
});

test("gamma aliases with a̲a̲ preserve the requested prefix and ending", () => {
  const examples = [
    ["`,@an=a", "ɣɔa\u0332nä"],
    ["äɔa\u0332nä", "ɣɔa\u0332nä"],
    ["ɣɔa\u0332nä", "ɣɔa\u0332nä"],
    ["~@a@ack=a", "Ɣa\u0332a\u0332ckä"],
    ["~a\u0332a\u0332ckä", "Ɣa\u0332a\u0332ckä"],
    ["Ɣa\u0332a\u0332ckä", "Ɣa\u0332a\u0332ckä"],
  ];

  for (const [source, expected] of examples) {
    const corrected = correctNuerText(source);
    assert.equal(corrected, expected, source);
    assert.equal(correctNuerText(corrected), expected, `re-correcting ${source}`);
  }
});

test("t@=]@=] alias preserves the doubly marked ɛ vowels", () => {
  const expected = "tɛ\u0332\u0308ɛ\u0332\u0308";

  for (const source of ["t@=]@=]", "t@ɛ\u0308@ɛ\u0308", expected]) {
    const corrected = correctNuerText(source);
    assert.equal(corrected, expected, source);
    assert.equal(correctNuerText(corrected), expected, `re-correcting ${source}`);
  }
});

test("j57kv alias preserves both underlined vowels", () => {
  const expected = "ji\u0332o\u0332kɛ";

  for (const source of ["j57kv", "j5o\u0332kɛ", expected]) {
    const corrected = correctNuerText(source);
    assert.equal(corrected, expected, source);
    assert.equal(correctNuerText(corrected), expected, `re-correcting ${source}`);
  }
});

test("comma and bracket aliases preserve their reviewed word spellings", () => {
  const examples = [
    ["gu@and,,[dan", "gua\u0332ndɔɔŋdan"],
    ["gua\u0332nd,,ŋdan", "gua\u0332ndɔɔŋdan"],
    ["gua\u0332ndɔɔŋdan", "gua\u0332ndɔɔŋdan"],
    ["mand,,[dan", "mandɔɔŋdan"],
    ["mand,,ŋdan", "mandɔɔŋdan"],
    ["mandɔɔŋdan", "mandɔɔŋdan"],
    ["{u@,t", "ŋuɔ\u0332t"],
    ["{uɔ\u0332t", "ŋuɔ\u0332t"],
    ["ŋuɔ\u0332t", "ŋuɔ\u0332t"],
    ["{u,t=a", "ŋuɔtä"],
    ["{uɔtä", "ŋuɔtä"],
    ["ŋuɔtä", "ŋuɔtä"],
  ];

  for (const [source, expected] of examples) {
    const corrected = correctNuerText(source);
    assert.equal(corrected, expected, source);
    assert.equal(correctNuerText(corrected), expected, `re-correcting ${source}`);
  }
});

test("additional contextual PDF aliases preserve the intended Nuer glyphs", () => {
  const examples = [
    ["~an", "Ɣan"],
    ["~=a", "Ɣä"],
    ["`@a@acku", "ɣa\u0332a\u0332cku"],
    ["w`xk`", "wäŋkä"],
    ["kuvth", "kuɛth"],
    ["l`rv", "lärɛ"],
    ["t00rv", "tɛ\u0308ɛ\u0308rɛ"],
    ["f66x", "ɣööŋ"],
    ["f]ndv", "ɣɔ\u0331ndɛ"],
    ["~@o@or", "Ɣo\u0332o\u0332r"],
    ["C56tdv", "Ci\u0332ötdɛ"],
    ["^,", "Ö,"],
    ["Ö,", "Ö,"],
    ["]m,", "ɛmɔ"],
    ["=o=o`", "ööɣ"],
    ["k==an", "kän"],
    ["maar@i>", "maari\u0332,"],
    ["ny@ieemaar@i>", "nyi\u0332eemaari\u0332,"],
    ["Y@i==eed]", "Yi\u0332ëëdɛ"],
    ["gu]r", "guɔ\u0331r"],
    ["gu]rkv", "guɔ\u0331rkɛ"],
    ["p=al@ik=a>", "päli\u0332kä,"],
    ["P==al@i", "Päli\u0332"],
    ["t\u025Bthk\u0263", "t\u025Bthk\u00E4 "],
    ["x\u00EBr", "\u014B\u00EBr"],
    ["cie\u0332x", "cie\u0332\u014B"],
    ["k\u0263", "k\u00E4"],
    ["kvvliw", "k\u025B\u025Bliw"],
    ["pu\u025B\u025Bnyd\u025B", "pu\u0254\u0332\u0254\u0332nyd\u025B"],
    ["pivthk\u0254", "pi\u025Bthk\u0254"],
    ["Do\u0332nyk\u0263divn", "Do\u0332nyk\u00E4di\u025Bn"],
    ["p\u0263l", "p\u00E4l"],
    ["t\u0263\u0263m\u025B", "t\u00E4\u00E4m\u025B"],
    ["bvvl", "b\u025B\u025Bl"],
    ["Ku\u0263\u0263r", "Ku\u00E4\u00E4r"],
    ["t\u025B\u025Bw", "t\u0254\u0332\u0254\u0332w"],
    ["thuk\u0194divn", "thuk\u00E4di\u025Bn"],
    ["f\u00F6\u00F6", "\u0194\u00F6\u00F6"],
    ["Kak\u0263d\u025B", "Kak\u00E4d\u025B"],
    ["vn", "\u025Bn"],
    ["c\u0263\u014B", "c\u00E4\u014B"],
    ["K\u0263", "K\u00E4"],
    ["l\u0263r", "l\u00E4r"],
    ["t\u025B\u025Bwk\u0263", "t\u0254\u0332\u0254\u0332wk\u00E4"],
    ["Yupk\u0263d\u025B", "Yupk\u00E4d\u025B"],
    ["vm\u0254", "\u025Bm\u0254"],
    ["y\u0263c", "y\u00E4c"],
  ];

  for (const [source, expected] of examples) {
    assert.equal(correctNuerText(source), expected, source);
  }
});

test("new PDF aliases preserve surrounding Nuer text and combining marks", () => {
  const examples = [
    ["r\u025B\u014B", "r\u0254\u0332\u014B"],
    ["k\u025Bc", "k\u0254\u0332c"],
    ["Bu\u0254y\u0263du", "Bu\u0254y\u00E4du"],
    ["t44", "t\u025B\u0332\u0308\u025B\u0332\u0308"],
    ["k\u0263", "k\u00E4"],
    ["k\u0263 ", "k\u00E4 "],
    ["b\u0263", "b\u00E4"],
    ["Ku\u0263r", "Ku\u00E4r"],
    ["bu\u025Bmdu", "bu\u0254\u0332mdu"],
    ["thu\u025Bk", "thu\u0254\u0332k"],
    ["Thu\u025B\u025Bku", "Thu\u0254\u0331\u0254\u0331ku"],
    ["Cu\u014Bku", "Cu\u014Bku"],
    ["p\u0263\u0263m", "p\u00E4\u00E4m"],
    ["mu\u025B\u025Bn", "mu\u0254\u0332\u0254\u0332n"],
    ["\u00F6\u00F6f", "\u0194\u00F6\u00F6"],
    ["w\u0263xk\u0254", "w\u00E4\u014Bk\u0254"],
    ["r\u025B", "r\u0254\u0332"],
    ["Mock,", "Mock\u0254"],
    ["t\u025Bw", "t\u0254\u0331w"],
    ["xa\u0332th", "\u014Ba\u0332th"],
  ];

  for (const [source, expected] of examples) {
    assert.equal(correctNuerText(source), expected, source);
  }
});

test("latest glyph corrections remain stable when reviewed more than once", () => {
  const examples = [
    ["~an", "Ɣan"],
    ["~=a", "Ɣä"],
    ["`@a@acku", "ɣa\u0332a\u0332cku"],
    ["w`xk`", "wäŋkä"],
    ["kuvth", "kuɛth"],
    ["l`rv", "lärɛ"],
    ["t00rv", "tɛ\u0308ɛ\u0308rɛ"],
    ["f66x", "ɣööŋ"],
    ["f]ndv", "ɣɔ\u0331ndɛ"],
    ["k==an", "kän"],
    ["maar@i>", "maari\u0332,"],
    ["ny@ieemaar@i>", "nyi\u0332eemaari\u0332,"],
    ["Y@i==eed]", "Yi\u0332ëëdɛ"],
    ["gu]r", "guɔ\u0331r"],
    ["gu]rkv", "guɔ\u0331rkɛ"],
    ["]m,", "ɛmɔ"],
    ["=o=o`", "ööɣ"],
    ["k==an", "kän"],
    ["P==al@i", "Päli\u0332"],
    ["k\u0263r\u0254a", "k\u00E4r\u0254a"],
    ["k\u0263", "k\u00E4"],
    ["Ku\u0263\u0263r", "Ku\u00E4\u00E4r"],
    ["mu\u025B\u025Bn", "mu\u0254\u0332\u0254\u0332n"],
    ["mu]]n", "mu\u0254\u0332\u0254\u0332n"],
    ["t``th", "t\u00E4\u00E4th"],
    ["Cuxku", "Cu\u014Bku"],
    ["li[>", "li\u014B,"],
    ["^f", "\u0194\u00F6\u00F6"],
    ["Baaxd\u025B", "Baa\u014Bd\u025B"],
    ["kaaxni\u0332", "kaa\u014Bni\u0332"],
    ["Cuxni\u0332d\u025B", "Cu\u014Bni\u0332d\u025B"],
    ["ru\u025Bn\u0254", "ru\u0254\u0332n\u0254"],
    ["s", "\u0254"],
    ["bu\u0254y\u0263", "bu\u0254y\u00E4"],
    ["K\u0263", "K\u00E4"],
    ["t\u025Bthk\u0263", "t\u025Bthk\u00E4 "],
    ["no\u0332x", "no\u0332\u014B"],
    ["xi\u0332i\u0332c", "\u014Bi\u0332i\u0332c"],
    ["f\u00F6\u00F6", "\u0194\u00F6\u00F6"],
    ["m\u0263\u0263", "m\u00E4\u00E4"],
    ["k\u0263n\u0263d\u025B", "k\u00E4n\u00E4d\u025B"],
    ["Bum\u0263d\u025B", "Bum\u00E4d\u025B"],
    ["m\u0263ni\u0332", "m\u00E4ni\u0332"],
    ["pu\u0254ny\u0263", "pu\u0254ny\u00E4"],
    ["`", "\u00E4"],
    ["k\u0263", "k\u00E4"],
    ["ca\u0332x", "ca\u0332\u014B"],
    ["f\u0263", "\u0194\u00E4"],
    ["f\u0263n", "\u0263\u00E4n"],
    ["\u00E4\u00F6\u00F6", "\u0194\u00F6\u00F6"],
    ["`=o=o", "\u0194\u00F6\u00F6"],
    ["\u00E4\u0254aa", "\u0194\u0254aa"],
    ["`,aa", "\u0194\u0254aa"],
    ["Lu1x", "Lua\u0332ŋ"],
    ["Lua\u0332x", "Lua\u0332ŋ"],
    ["lu`xkv", "luäŋkɛ"],
    ["luäxkɛ", "luäŋkɛ"],
    ["x1c", "ŋa\u0332c"],
    ["wu]cdv", "wuɔ\u0332cdɛ"],
    ["mu]n", "muɔ\u0332n"],
    ["Af", "AƔ"],
    ["liakv", "liakɛ"],
    ["m\u0263\u0263", "m\u00E4\u00E4"],
    ["t\u0263\u0263th", "t\u00E4\u00E4th"],
    ["t\u00E4\u00E4th", "t\u00E4\u00E4th"],
    ["Thu\u025B\u025Bku", "Thu\u0254\u0331\u0254\u0331ku"],
    ["f\u00F6\u00F6", "\u0194\u00F6\u00F6"],
    ["mu\u025B\u025Bn", "mu\u0254\u0332\u0254\u0332n"],
    ["mu\u0254\u0332\u0254\u0332n", "mu\u0254\u0332\u0254\u0332n"],
  ];

  for (const [source, expected] of examples) {
    const corrected = correctNuerText(source);
    assert.equal(corrected, expected, source);
    assert.equal(correctNuerText(corrected), expected, `re-correcting ${source}`);
  }
});

test("Guɛk and ɣɔa reviewed spellings survive PDF fallbacks", () => {
  const examples = [
    ["Gu]k", "Guɛk"],
    ["Guɔ\u0332k", "Guɛk"],
    ["Guɛk", "Guɛk"],
    ["\u0060,a", "ɣɔa"],
    ["äɔa", "ɣɔa"],
    ["ɣɔa", "ɣɔa"],
  ];

  for (const [source, expected] of examples) {
    const corrected = correctNuerText(source);
    assert.equal(corrected, expected, source);
    assert.equal(correctNuerText(corrected), expected, `re-correcting ${source}`);
  }
});

test("user-reviewed hymn spellings are preserved by PDF correction preview", () => {
  const examples = [
    ["duɛpdu", "duɔ\u0331pdu"],
    ["du]pdu", "duɔ\u0331pdu"],
    ["duɔ\u0331pdu", "duɔ\u0331pdu"],
    ["Föö", "Ɣöö"],
    ["F66", "Ɣöö"],
    ["Ɣöö", "Ɣöö"],
    ["fɛa\u0332a\u0332n", "ɣɔ\u0331a\u0332a\u0332n"],
    ["f]11n", "ɣɔ\u0331a\u0332a\u0332n"],
    ["ɣɔ\u0331a\u0332a\u0332n", "ɣɔ\u0331a\u0332a\u0332n"],
    ["äɔni", "ɣɔni"],
    ["\u0060,ni?", "ɣɔni"],
    ["ɣɔni", "ɣɔni"],
    ["äa\u0332a\u0332cni", "ɣa\u0332a\u0332cni"],
    ["\u0060@a@acni", "ɣa\u0332a\u0332cni"],
    ["ɣa\u0332a\u0332cni", "ɣa\u0332a\u0332cni"],
    ["Lɛa\u0332ŋ", "Lɔ\u0331a\u0332ŋ"],
    ["L]1x", "Lɔ\u0331a\u0332ŋ"],
    ["Lɔ\u0331a\u0332ŋ", "Lɔ\u0331a\u0332ŋ"],
    ["duɛpdä", "duɔ\u0331pdä"],
    ["du]pd\u0060", "duɔ\u0331pdä"],
    ["duɔ\u0331pdä", "duɔ\u0331pdä"],
    ["~ä", "Ɣä"],
    ["~=a", "Ɣä"],
    ["Ɣä", "Ɣä"],
    ["Beth-lɛ-äɛm", "Beth-lɛ-ɣɛm"],
    ["Beth-l]-\u0060]m", "Beth-lɛ-ɣɛm"],
    ["Beth-lɛ-ɣɛm", "Beth-lɛ-ɣɛm"],
    ["A\u0332ä", "A\u0332ɣ"],
    ["@A\u0060", "A\u0332ɣ"],
    ["A\u0332ɣ", "A\u0332ɣ"],
    ["<-gäth-täth", "Ɔ-gäth-täth"],
    ["<-g=ath\nt=ath", "Ɔ-gäth-täth"],
    ["Ɔ-gäth-täth", "Ɔ-gäth-täth"],
    ["~,,mä", "Ɣɔɔmä"],
    ["~,,m=a", "Ɣɔɔmä"],
    ["Ɣɔɔmä", "Ɣɔɔmä"],
    ["äɔmä", "ɣɔmä"],
    ["\u0060,m=a", "ɣɔmä"],
    ["ɣɔmä", "ɣɔmä"],
    ["äɔ\u0332ɔ\u0332ni", "ɣɔ\u0332ɔ\u0332ni"],
    ["\u0060@,@,ni", "ɣɔ\u0332ɔ\u0332ni"],
    ["ɣɔ\u0332ɔ\u0332ni", "ɣɔ\u0332ɔ\u0332ni"],
    ["äɔ\u0332n", "ɣɔ\u0332n"],
    ["\u0060@,n", "ɣɔ\u0332n"],
    ["ɣɔ\u0332n", "ɣɔ\u0332n"],
    ["ää", "ɣä"],
    ["\u0060=a", "ɣä"],
    ["ɣä", "ɣä"],
    ["wa\u0332n,", "wa\u0332nɔ"],
    ["w@an,", "wa\u0332nɔ"],
    ["wa\u0332nɔ", "wa\u0332nɔ"],
    ["OOä", "OOɣ"],
    ["OO\u0060", "OOɣ"],
    ["OOɣ", "OOɣ"],
    ["kɔrɔ\u0331", "kɔrɛ"],
    ["kɔrɔ\u0332", "kɔrɛ"],
    ["k,r]", "kɔrɛ"],
    ["kɔrɛ", "kɔrɛ"],
    ["äɛ\u0332öö", "ɣöö"],
    ["\u0060==o=o", "ɣöö"],
    ["ɣöö", "ɣöö"],
    ["Guɔ\u0332cɛ", "Guɛcɛ"],
    ["Guɛcɛ", "Guɛcɛ"],
    ["Gu]c]", "Guɛcɛ"],
    ["Ӧf", "Ӧɣ"],
    ["Ӧɣ", "Ӧɣ"],
    ["fä", "ɣä"],
    ["ɣä", "ɣä"],
    ["Muɛlɛ", "Muɔ\u0331lɛ"],
    ["Mu]lv", "Muɔ\u0331lɛ"],
    ["Muɔ\u0331lɛ", "Muɔ\u0331lɛ"],
    ["Faal", "Ɣaal"],
    ["Ɣaal", "Ɣaal"],
    ["{ut", " ŋut"],
    ["x {ut", "x ŋut"],
    ["{un", "ŋun"],
    ["ŋun", "ŋun"],
    ["thuɛli", "thuɔ\u0331li"],
    ["thu]li", "thuɔ\u0331li"],
    ["thuɔ\u0331li", "thuɔ\u0331li"],
    ["ji\u0332öthkun", "ji\u0332öthkun"],
    ["j56thkun", "ji\u0332öthkun"],
    ["Fɛɛdä", "Ɣɔ\u0332ɔ\u0332dä"],
    ["F]]d\u0060", "Ɣɔ\u0332ɔ\u0332dä"],
    ["Ɣɔ\u0332ɔ\u0332dä", "Ɣɔ\u0332ɔ\u0332dä"],
    ["duɛpdun", "duɔ\u0331pdun"],
    ["du]pdun", "duɔ\u0331pdun"],
    ["duɔ\u0331pdun", "duɔ\u0331pdun"],
    ["öf", "öɣ"],
    ["6f", "öɣ"],
    ["öɣ", "öɣ"],
    ["Ɛlɛŋ", "Ɛlɔ\u0331ŋ"],
    ["Vl]x", "Ɛlɔ\u0331ŋ"],
    ["Ɛlɔ\u0331ŋ", "Ɛlɔ\u0331ŋ"],
    ["duɛpdan", "duɔ\u0331pdan"],
    ["du]pdan", "duɔ\u0331pdan"],
    ["duɔ\u0331pdan", "duɔ\u0331pdan"],
    ["fa\u0332a\u0332c", "ɣa\u0332a\u0332c"],
    ["f11c", "ɣa\u0332a\u0332c"],
    ["ɣa\u0332a\u0332c", "ɣa\u0332a\u0332c"],
    ["Neerɔ\u0332", "Neerɛ"],
    ["Neerv", "Neerɛ"],
    ["Neerɛ", "Neerɛ"],
    ["Dhuɛl", "Dhuɔ\u0331l"],
    ["Dhu]l", "Dhuɔ\u0331l"],
    ["Dhuɔ\u0331l", "Dhuɔ\u0331l"],
    ["wuɛw", "wuɔ\u0331w"],
    ["wu]w", "wuɔ\u0331w"],
    ["wuɔ\u0331w", "wuɔ\u0331w"],
    ["Lɛa\u0332ŋɛ", "Lɔ\u0331a\u0332ŋɛ"],
    ["L]1xv", "Lɔ\u0331a\u0332ŋɛ"],
    ["Lɔ\u0331a\u0332ŋɛ", "Lɔ\u0331a\u0332ŋɛ"],
    ["duɛp", "duɔ\u0331p"],
    ["du]p", "duɔ\u0331p"],
    ["duɔ\u0331p", "duɔ\u0331p"],
    ["Beth-le-feem", "Beth-le-ɣeem"],
    ["Beth-le-ɣeem", "Beth-le-ɣeem"],
    ["äɔ\u0332ɔ\u0332k", "ɣɔ\u0332ɔ\u0332k"],
    ["\u0060@,@,k", "ɣɔ\u0332ɔ\u0332k"],
    ["ɣɔ\u0332ɔ\u0332k", "ɣɔ\u0332ɔ\u0332k"],
    ["Na-dhɛ-rɔ\u0332-thä", "Na-dhɛ-rɛ-thä"],
    ["Na-dhɛ-rɛ-thä", "Na-dhɛ-rɛ-thä"],
    ["Na-dhv-rv-th\u0060", "Na-dhɛ-rɛ-thä"],
    ["Cuarɔ\u0332", "Cuarɛ"],
    ["Cuarv", "Cuarɛ"],
    ["Cuarɛ", "Cuarɛ"],
    ["tɛɛcɛ", "tɔ\u0332ɔ\u0332cɛ"],
    ["t]]cv", "tɔ\u0332ɔ\u0332cɛ"],
    ["tɔ\u0332ɔ\u0332cɛ", "tɔ\u0332ɔ\u0332cɛ"],
    ["Guɔ\u0332cä", "Guɛcä"],
    ["Guɛcä", "Guɛcä"],
    ["Guvc`", "Guɛcä"],
    ["Jɛc", "Jɔ\u0332c"],
    ["J]c", "Jɔ\u0332c"],
    ["Jɔ\u0332c", "Jɔ\u0332c"],
    ["gɛaa", "gɔ\u0331aa"],
    ["g]aa", "gɔ\u0331aa"],
    ["gɔ\u0331aa", "gɔ\u0331aa"],
    ["lɛr", "lɔ\u0331r"],
    ["l]r", "lɔ\u0331r"],
    ["lɔ\u0331r", "lɔ\u0331r"],
    ["lɛac", "lɔ\u0331ac"],
    ["l]ac", "lɔ\u0331ac"],
    ["lɔ\u0331ac", "lɔ\u0331ac"],
    ["nyuɛni\u0332", "nyuɔ\u0331ni\u0332"],
    ["nyu]n5", "nyuɔ\u0331ni\u0332"],
    ["nyuɔ\u0331ni\u0332", "nyuɔ\u0331ni\u0332"],
    ["~a\u0332a\u0332c", "Ɣa\u0332a\u0332c"],
    ["~@a@ac", "Ɣa\u0332a\u0332c"],
    ["äa\u0332a\u0332c", "ɣa\u0332a\u0332c"],
    ["`@a@ac", "ɣa\u0332a\u0332c"],
    ["gä=======äy", "gääy"],
    ["g=a=========ay", "gääy"],
    ["gääy", "gääy"],
    ["göörɔ\u0332", "göörɛ"],
    ["g=o=or]", "göörɛ"],
    ["göörɛ", "göörɛ"],
    ["kɛa\u0332k", "kɔ\u0331a\u0332k"],
    ["k]1k", "kɔ\u0331a\u0332k"],
    ["kɔ\u0331a\u0332k", "kɔ\u0331a\u0332k"],
    ["Kɛa\u0332k", "Kɔ\u0331a\u0332k"],
    ["K]1k", "Kɔ\u0331a\u0332k"],
    ["af", "aɣ"],
    ["f`", "ɣä"],
    ["vɔ", "Ɛ,"],
    ["Thuɛr-biɛɛli\u0332", "Thuɔ\u0331r-biɛɛli\u0332"],
    ["Thu]r-bivvl5", "Thuɔ\u0331r-biɛɛli\u0332"],
    ["thu]", "thuɔ\u0331"],
    ["Thu]", "Thuɔ\u0331"],
    ["Thu]l", "Thuɔ\u0331l"],
    ["Thuɛl", "Thuɔ\u0331l"],
    ["cuɛŋ", "cuɔ\u0331ŋ"],
    ["cu]x", "cuɔ\u0331ŋ"],
    ["cuv", "cuɛ"],
    ["%-li-cä", "I\u0332-li-cä"],
    ["%thvruvl", "I\u0332thɛ-ruɛl"],
    ["pu]nydv", "puɔ\u0332nydɛ"],
    ["puɛnydɛ", "puɔ\u0332nydɛ"],
    ["di]k", "diɔ\u0331k"],
    ["diɛk", "diɔ\u0331k"],
    ["Di]k", "Diɔ\u0331k"],
    ["d]divn", "dɔ\u0332diɛn"],
    ["dɛdiɛn", "dɔ\u0332diɛn"],
    ["k]1c", "kɔ\u0332a\u0332c"],
    ["K]1c", "Kɔ\u0332a\u0332c"],
    ["kɛa\u0332c", "kɔ\u0332a\u0332c"],
    ["k]c", "kɔ\u0332c"],
    ["kɛc", "kɔ\u0332c"],
    ["l\u0060=ariv", "lääriɛ"],
    ["j]]r", "jɔ\u0332ɔ\u0332r"],
    ["jɛɛr", "jɔ\u0332ɔ\u0332r"],
    ["Kɛc", "Kɔ\u0331c"],
    ["K]c", "Kɔ\u0331c"],
    ["ɛlɛŋ", "ɛlɔ\u0331ŋ"],
    ["vl]x", "ɛlɔ\u0331ŋ"],
    ["[,aani", "ŋɔaani"],
    ["xs1x", "ŋɔa\u0332ŋ "],
    ["f1c", ""],
    ["f11ck", ""],
    ["ls1x", "lɔa\u0332ŋ"],
    ["~=o=o", "Ɣöö"],
    ["\u0060=a", "ɣä"],
    [">", " , "],
    ["baax\u0060", "baaŋä"],
    ["cuxxn5", "cuŋni\u0332"],
    ["gaax5", "gaaŋi\u0332"],
    ["r]", "rɔ\u0332"],
    ["d]x", "dɔ\u0332ŋ"],
    ["s,", "ɔ,"],
    ["k]x", "kɔ\u0332ŋ"],
    ["F\u0060n", "Ɣän"],
    ["f\u0060n", "ɣän"],
    ["c51", "ci\u0332a\u0332"],
    ["L511", "Li\u0332a\u0332a\u0332"],
    ["L1rv", "La\u0332rɛ"],
    ["g7rv", "go\u0332rɛ"],
    ["civkdivn", "ciɛkdiɛn"],
    ["T]]w\u0060dv", "Tɔ\u0332ɔ\u0332wädɛ"],
    ["T]rpu]t", "Tɔ\u0331rpuɔ\u0332t"],
    ["66f", "ööɣ"],
    ["Thiaxv", "Thiaŋɛ"],
    ["Livxv", "Liɛŋɛ"],
    ["T=]thl,ac", "Tɛ\u0308thlɔac"],
    ["O\u0060", "Oɣ"],
    ["j@i=]c]", "ji\u0332ɛ\u0308cɛ"],
    ["j,-,", "jɔ-ɔ"],
    ["A\u0060", "Aɣ"],
    ["\u0060=an", "ɣän"],
    ["[=]=]ny", "ŋɛ\u0308ɛ\u0308ny"],
    ["{=athn@i", "ŋäthni\u0332"],
    ["Tu]xn5ku", "Tuɔ\u0332ŋni\u0332ku"],
    ["f]]n5", "ɣɔ\u0332ɔ\u0332ni\u0332"],
    ["nyu@ank,", "nyua\u0332nkɔ"],
    ["l=atk,", "lätkɔ"],
    ["{@ack,", "ŋa\u0332ckɔ"],
    ["[@ack,", "ŋa\u0332ckɔ"],
    ["cak,", "cak,"],
    ["ru]n", "ruɔ\u0331n"],
    ["ruɛn", "ruɔ\u0331n"],
    ["gu,[k]", "guɔŋkɛ"],
    ["{ot]", "ŋotɛ"],
    ["{u=]tn@i", "ŋuɛ\u0308tni\u0332"],
    ["J]]n", ""],
    ["(6x)", "(6x)"],
    ["~=a", "Ɣä"],
    ["^^f", "ÖÖƔ"],
    ["wu]n", "wuɔ\u0332n"],
    ["guurv", "guurɛ"],
    ["guurɛ", "guurɛ"],
    ["gu]r`", "guɔ\u0331rä"],
    ["g]r", "gɛr"],
    ["wiecmu]n", "wiecmuɔ\u0331n"],
    ["äɔamkɛ", "ɣɔamkɛ"],
    ["`,amk]", "ɣɔamkɛ"],
    ["kɛfa\u0332a\u0332cdiɛn", "kɛɣa\u0332a\u0332cdiɛn"],
    ["a\u0060", "aɣ"],
    ["mock,", "mockɔ"],
    ["\u0060,w", "ɣɔw"],
    ["li[k,", "liŋkɔ"],
    ["thi=eck,", "thiëckɔ"],
    ["@a\u0060", "a\u0332ɣ"],
    ["t=]thl,aac", "tɛ\u0308thlɔaac"],
    ["x]11thkv", "ŋɔ\u0332a\u0332a\u0332thkɛ"],
    ["t]1cnv", "tɔ\u0331a\u0332cnɛ"],
    ["l]1xnv", "lɔ\u0331a\u0332ŋnɛ"],
    ["bu]l", "buɔ\u0331l"],
    ["bu]l5", "buɔ\u0331li\u0332"],
    ["F\u0060", "Ɣä "],
    ["guvc\u0060", "guɛcä"],
  ];

  for (const [source, expected] of examples) {
    const corrected = correctNuerText(source);
    assert.equal(corrected, expected, source);
    assert.equal(correctNuerText(corrected), expected, `re-correcting ${source}`);
  }
});

test("new PDF corrections apply only to the reviewed source passages", () => {
  const examples = [
    ["Yecu c[v Ben[df Thi;k", "Yecu cäŋ Benädɛ Thia̲k"],
    ["Jfn Cf X[ Moc Dit", "Jɛn Cɛ ɣä Moc Dit"],
    [`B2 ksn j1k kf gu;;th ruqnwaav gek[
yi11r in busy nhial, gu;;th in b2 jiath
lsac kffliw thuqk th2n. C[v in w;;
cuqv thok r\\\\k Dha-ysn gu;;th in caa
thukf lfp, k[ baa jfn thuqk teek[ xsaa.`,
    `Bi̲ kɔn jëk kɛ gua̲a̲th ruɔ̲nwaaŋ gekä
yiëër in buɔy nhial, gua̲a̲th in bi̲ jiath
lɔac kɛɛliw thuɔ̲k thi̲n. Cäŋ in wa̲a̲
cuɔ̲ŋ thok rɛ̈ɛ̈k Dha-yɔn gua̲a̲th in caa
thukɛ lɛp, kä baa jɛn thuɔ̲k teekä ɣɔaa.`],
    [`(Bë kɔn ja̲k kɛ runwav) (bë l;r
malf). (Ban nyuur thok yia̲a̲r
teekŋ) t\\thlɔaac mi̲ /caa dee luŋɛ
kɛ lŋr. (Biŋ ɛ;c kɛ gu;th
ruqnwaav) (bë ɛ;ckf gu;th
ruqnwaav) (t\\thlɔaac mi̲ dëët) (bë
kɔn ja̲k kɛ runwav) rfy r\\\\k in te̲e̲
(guŋth vuaan)`,
    `(Bi̲ kɔn Jëk kɛ runwaŋ) (bi̲ la̲r
malɛ). (Ban nyuur thok yia̲a̲r
teekä) tɛ̈thlɔaac mi̲ /caa dee luŋɛ
kɛ lŋr. (Biŋ ɛa̲c kɛ gua̲th
ruɔ̲nwaaŋ) (bi̲ ɛa̲ckɛ gua̲th
ruɔ̲nwaaŋ) (tɛ̈thlɔaac mi̲ dëët) (bi̲
kɔn Jëk kɛ runwaŋ) rɛy rɛ̈ɛ̈k in te̲e̲
(guŋth ŋuaan)`],
    [`(B2 ksn j1k kf runwav) (b2 l;r
malf). (Ban nyuur thok yi11r
teek[) t\\thlsaac m2 /caa dee lu[v
kf l[r. (Bi[ v;c kf gu;th
ruqnwaav) (b2 v;ckf gu;th
ruqnwaav) (t\\thlsaac m2 d22t) (b2
ksn j1k kf runwav) rfy r\\\\k in t33
(gu[th vuaan)`,
    `(Bi̲ kɔn Jëk kɛ runwaŋ) (bi̲ la̲r
malɛ). (Ban nyuur thok yiëër
teekä) tɛ̈thlɔaac mi̲ /caa dee luäŋ
kɛ lär. (Biä ŋa̲c kɛ gua̲th
ruɔ̲nwaaŋ) (bi̲ ŋa̲ckɛ gua̲th
ruɔ̲nwaaŋ) (tɛ̈thlɔaac mi̲ di̲i̲t) (bi̲
kɔn Jëk kɛ runwaŋ) rɛy rɛ̈ɛ̈k in te̲e̲
(guäth ŋuaan)`],
    [`Ban j1k th2n n2kf runwav, kf l[r
tfthk[ lsaac, k[ b2 ksn nyuur thok
yi11r teek[ tfth lsac m2 /caa dee
lu[v kf l[r. Bi[ v;c th2n n2kf
runwav baa t\\thlsaac m2 d22t, (b2
ksn
j1k
th2n)
kf
gu;;th
ruqnwaav, rfy r\\\\k in t33 (gu[th
vuaan.)`,
    `Ban jëk thi̲n ni̲kɛ runwaŋ, kɛ lär
tɛthkä lɔaac, kä bi̲ kɔn nyuur thok
yiëër teekä tɛth lɔac mi̲ /caa dee
luäŋ kɛ lär. Biä ŋa̲c thi̲n ni̲kɛ
runwaŋ baa tɛ̈thlɔaac mi̲ di̲i̲t, (bi̲
kɔn
jëk
thi̲n)
kɛ
gua̲a̲th
ruɔ̲nwaaŋ, rɛy rɛ̈ɛ̈k in te̲e̲ (guäth
ŋuaan.)`],
    [`Cf x;;ck[ diaal k;n a we n2 k[ c[v
in busy, Jfn cf x[ moc dit; f dit m2
g[[y naath. F dit m2 g[[y naath fn
min b[ kft k[ b2 t\\th lsac kiet
rfyd[, Jfn cf x[ moc dit; f dit m2
g[[y naath.`,
    `Cɛ ɣa̲a̲ckä diaal ka̲n a we ni̲ kä cäŋ
in buɔy, Jɛn cɛ ɣä moc dit; ɛ dit mi̲
gääy naath. Ɛ dit mi̲ gääy naath ɛn
min bä kɛt kä bi̲ tɛ̈th lɔac kiet
rɛydä, Jɛn cɛ ɣä moc dit; ɛ dit mi̲
gääy naath.`],
    [`(Jfn cf x[ moc dit) (b[ kiet kf jf)
(Jfn cf x[ lony) (k[ duer kfnf diw)
(Liakf Ci]tdf) (fn Ku[[r[) (kf dit
m2 g[[y naath) (f duvd[ p;ny.)`,
    `(Jɛn cɛ ɣä moc dit) (bä kiet kɛ jɛ)
(Jɛn cɛ ɣä lony) (kä duer kɛnɛ diw)
(Liakɛ Ciötdɛ) (ɛn Kuäärä) (kɛ dit
mi̲ gääy naath) (ɛ duŋdä pa̲ny.)`],
    [`Kf ŋɛɛ caa ŋŋ kŋn /cŋn bë lf lëw /cë
kɔn bëlf dŋk piny, Jfn cf ŋŋ moc
dit; f dit më gŋŋy naath. Kfn nën
tqtq rfy muqqn in gɔaa bë kɔn kft në
diit, Jfn cf ŋŋ moc dit; f dit më
gŋŋy naath.`,
    `Kɛ ɣöö caa ɣä kän /cän bi̲ lɛ li̲w /ci̲
kɔn bi̲lɛ däk piny, Jɛn cɛ ɣä moc
dit; ɛ dit mi̲ gääy naath. Kɛn ni̲n
tɔ̲tɔ̲ rɛy muɔ̲ɔ̲n in gɔaa bi̲ kɔn kɛt ni̲
diit, Jɛn cɛ ɣä moc dit; ɛ dit mi̲
gääy naath.`],
    [`L;t Kusth votdf d2t, g==rf v11r t2
vuan, kf x]] nfy tin t33 th2n t[[mf
kuiykf, palnf kf x]] dee Kuoth
v11r kak[ rep, fn Yecu c2 c[v
Ben[df cop.`,
    `La̲t Kuɔth ŋotdɛ di̲t, go̲o̲rɛ ŋëër ti̲
ŋuan, kɛ ɣöö nɛy tin te̲e̲ thi̲n täämɛ
kuiykɛ, palnɛ kɛ ɣöö dee Kuoth
ŋëër kakä rep, ɛn Yecu ci̲ cäŋ
Benädɛ cop.`],
    [`Yecu bf ben; bf luny jsk f nysk
fn Yecu, Jfn bf dhil ben. (Bf
puqth ben n]]v nfy tin cif v[th,
nfy tin c2 Jf v[th a gsaa.)`,
    `Yecu bɛ ben; bɛ luny jɔk ɛ nyɔk
ɛn Yecu, Jɛn bɛ dhil ben. (Bɛ
puɔ̲th ben nööŋ nɛy tin ciɛ ŋäth,
nɛy tin ci̲ Jɛ ŋäth a gɔaa.)`],
    [`Cf thi;k b2 w[v nath diaal f
nfn, bf puqthdf n]v nfy tin c2
Jf l[t2k[ a gsaa.`,
    `Cɛ thia̲k bi̲ wäŋ nath diaal ɛ
nɛn, bɛ puɔ̲thdɛ nöŋ nɛy tin ci̲
Jɛ läti̲kä a gɔaa.`],
    [`F nysk, b2 w[v nath diaal f
nfn, bf puqthdf n]v nfy tin c2
Jf v[th a gsaa tin c2 Jf l[t2k[.`,
    `Ɛ nyɔk, bi̲ wäŋ nath diaal ɛ
nɛn, bɛ puɔ̲thdɛ nöŋ nɛy tin ci̲
Jɛ ŋäth a gɔaa tin ci̲ Jɛ läti̲kä.`],
    [`Fn t[[mf t22 rfy Kusth, k[ 2 ruun b2
jiffn ksr Kusth b2 we k[ ji[[k. here
bendf fn Yecu bf j2 jek win2th? Fn
Yecu c2 c[v Ben[df thi;k.`,
    `Ɛn täämɛ ti̲i̲ rɛy Kuɔth, kä i̲ ruun bi̲
jiɛɛn kɔr Kuɔth bi̲ we kä jiääk.
bendɛ ɛn Yecu bɛ ji̲ jek wini̲th? Ɛn
Yecu ci̲ cäŋ Benädɛ thia̲k.`],
    [`A laik t33 kf Kuoth kf c[v fmf, b2
x[n a l[[t Kusth m2 duvdf p;ny.
/C[n b2 we k[ xswm[n2 pek teek[.
Fn Yecu c2 c[v Ben[df cop.`,
    `A liak te̲e̲ kɛ Kuoth kɛ cäŋ ɛmɛ, bi̲
ɣän a läät Kuɔth mi̲ duŋdɛ pa̲ny.
/Cän bi̲ we kä ɣɔwmäni̲ pek teekä.
Ɛn Yecu ci̲ cäŋ Benädɛ cop.`],
  ];

  for (const [source, expected] of examples) {
    const corrected = correctNuerText(source, "new");
    assert.equal(corrected, expected, source);
    assert.equal(correctNuerText(corrected, "new"), expected, `re-correcting ${source}`);
  }
  const previousPreviewExamples = [
    ["Yecu cŋɛ Benŋdf Thi;k", "Yecu cäŋ Benädɛ Thia̲k"],
    [`Cf x;;ckŋ diaal k;n a we në kŋ cŋɛ
in buɔy, Jfn cf ŋŋ moc dit; f dit më
gŋŋy naath. F dit më gŋŋy naath fn
min bŋ kft kŋ bë t\\th lɔac kiet
rfydŋ, Jfn cf ŋŋ moc dit; f dit më
gŋŋy naath.`,
    `Cɛ ɣa̲a̲ckä diaal ka̲n a we ni̲ kä cäŋ
in buɔy, Jɛn cɛ ɣä moc dit; ɛ dit mi̲
gääy naath. Ɛ dit mi̲ gääy naath ɛn
min bä kɛt kä bi̲ tɛ̈th lɔac kiet
rɛydä, Jɛn cɛ ɣä moc dit; ɛ dit mi̲
gääy naath.`],
    [`(Jfn cf ŋŋ moc dit) (bŋ kiet kf jf)
(Jfn cf ŋŋ lony) (kŋ duer kfnf diw)
(Liakf Ciɛtdf) (fn Kuŋŋrŋ) (kf dit
më gŋŋy naath) (f duɛdŋ p;ny.)`,
    `(Jɛn cɛ ɣä moc dit) (bä kiet kɛ jɛ)
(Jɛn cɛ ɣä lony) (kä duer kɛnɛ diw)
(Liakɛ Ciötdɛ) (ɛn Kuäärä) (kɛ dit
mi̲ gääy naath) (ɛ duŋdä pa̲ny.)`],
    [`Kɛ ɣöö caa ɣä kän /cän bi̲ lɛ li̲w /ci̲
kɔn bi̲lɛ däk piny, Jɛn cɛ ɣä moc
dit; ɛ dit mi̲ gääy naath. Kɛn ni̲n
tɔ̱tɔ̱ rɛy muɔ̱ɔ̱n in gɔaa bi̲ kɔn kɛt ni̲
diit, Jɛn cɛ ɣä moc dit; ɛ dit mi̲
gääy naath.`,
    `Kɛ ɣöö caa ɣä kän /cän bi̲ lɛ li̲w /ci̲
kɔn bi̲lɛ däk piny, Jɛn cɛ ɣä moc
dit; ɛ dit mi̲ gääy naath. Kɛn ni̲n
tɔ̲tɔ̲ rɛy muɔ̲ɔ̲n in gɔaa bi̲ kɔn kɛt ni̲
diit, Jɛn cɛ ɣä moc dit; ɛ dit mi̲
gääy naath.`],
    [`L;t Kuɔth votdf dët, g==rf ɛa̲a̲r të
vuan, kf ŋɛɛ nfy tin te̲e̲ thën tŋŋmf
kuiykf, palnf kf ŋɛɛ dee Kuoth
ɛa̲a̲r kakŋ rep, fn Yecu cë cŋɛ
Benŋdf cop.`,
    `La̲t Kuɔth ŋotdɛ di̲t, go̲o̲rɛ ŋa̲a̲r ti̲
ŋuan, kɛ ɣöö nɛy tin te̲e̲ thi̲n täämɛ
kuiykɛ, palnɛ kɛ ɣöö dee Kuoth
ŋëër kakä rep, ɛn Yecu ci̲ cäŋ
Benädɛ cop.`],
    [`Yecu bf ben; bf luny jɔk f nyɔk
fn Yecu, Jfn bf dhil ben. (Bf
puqth ben nɛɛv nfy tin cif ɛŋth,
nfy tin cë Jf ɛŋth a gɔaa.)`,
    `Yecu bɛ ben; bɛ luny jɔk ɛ nyɔk
ɛn Yecu, Jɛn bɛ dhil ben. (Bɛ
puɔ̱th ben nööŋ nɛy tin ciɛ ŋäth,
nɛy tin ci̲ Jɛ ŋäth a gɔaa.)`],
    [`Cf thi;k bë wŋɛ nath diaal f
nfn, bf puqthdf nɛv nfy tin cë
Jf lŋtëkŋ a gɔaa.`,
    `Cɛ thia̲k bi̲ wäŋ nath diaal ɛ
nɛn, bɛ puɔ̱thdɛ nɛŋ nɛy tin ci̲
Jɛ läti̲kä a gɔaa.`],
    [`F nyɔk, bë wŋɛ nath diaal f
nfn, bf puqthdf nɛv nfy tin cë
Jf ɛŋth a gɔaa tin cë Jf lŋtëkŋ.`,
    `Ɛ nyɔk, bi̲ wäŋ nath diaal ɛ
nɛn, bɛ puɔ̱thdɛ nöŋ nɛy tin ci̲
Jɛ ŋäth a gɔaa tin ci̲ Jɛ läti̲kä.`],
    [`Fn tŋŋmf tëë rfy Kuɔth, kŋ 2 ruun bë
jiffn kɔr Kuɔth bë we kŋ jiŋŋk. here
bendf fn Yecu bf jë jek winëth? Fn
Yecu cë cŋɛ Benŋdf thi;k.`,
    `Ɛn täämɛ ti̲i̲ rɛy Kuɔth, kä i̲ ruun bi̲
jiɛɛn kɔr Kuɔth bi̲ we kä jiääk.
bendɛ ɛn Yecu bɛ ji̲ jek wini̲th? Ɛn
Yecu ci̲ cäŋ Benädɛ thia̲k.`],
    [`A laik te̲e̲ kf Kuoth kf cŋɛ fmf, bë
ŋŋn a lŋŋt Kuɔth më duɛdf p;ny.
/Cŋn bë we kŋ ŋɔwmŋnë pek teekŋ.
Fn Yecu cë cŋɛ Benŋdf cop.`,
    `A liak te̲e̲ kɛ Kuoth kɛ cäŋ ɛmɛ, bi̲
ɣän a läät Kuɔth mi̲ duŋdɛ pa̲ny.
/Cän bi̲ we kä ɣɔwmäni̲ pek teekä.
Ɛn Yecu ci̲ cäŋ Benädɛ cop.`],
    ["Jfn Cf ŋŋ Moc Dit", "Jɛn Cɛ ɣä Moc Dit"],
  ];
  for (const [source, expected] of previousPreviewExamples) {
    assert.equal(correctNuerText(source, "new"), expected, source);
  }
  assert.equal(correctNuerText("Jfn Cf X[ Moc Dit"), "Jfn Cf ŋŋ Moc Dit");
  assert.equal(correctNuerText("Jfn Cf X[ Moc Dit", "new"), "Jɛn Cɛ ɣä Moc Dit");
  assert.equal(correctNuerText("Jfn cf ŋŋ moc dit; f dit më gŋŋy naath. F dit më gŋŋy naath fn min bŋ kft", "new"),
    "Jɛn cɛ ɣä moc dit; ɛ dit mi̲ gääy naath. Ɛ dit mi̲ gääy naath ɛn min bä kɛt");
  assert.equal(correctNuerText("Jfn cf ŋŋ moc dit; f dit më gŋŋy naath.", "old"),
    "Jfn cf ŋŋ moc dit; f dit më gŋŋy naath.");
  const unsampledVerse = `Buɔyf fn duqqp in jŋŋl kɔnf kf
wedan r==l nhial, Jfn cf ŋŋ moc
dit; f dit më gŋŋy naath. F dit më
gŋŋy naath fn min bŋ kft ŋŋn cŋ Jf
nɛv puɔny, Jfn cf ŋŋ moc dit; f dit
më gŋŋy naath.`;
  const newProfilePreview = correctNuerText(unsampledVerse, "new");
  assert.equal(newProfilePreview, `Buɔyɛ ɛn duɔ̲ɔ̲p in jääl kɔnɛ kɛ
wedan ro̲o̲l nhial, Jɛn cɛ ɣä moc
dit; ɛ dit mi̲ gääy naath. Ɛ dit mi̲
gääy naath ɛn min bä kɛt ɣän cä Jɛ
nöŋ puɔny, Jɛn cɛ ɣä moc dit; ɛ dit
mi̲ gääy naath.`);
  assert.equal(correctNuerText(newProfilePreview, "new"), newProfilePreview);
  assert.match(correctNuerText(unsampledVerse, "old"), /Jfn cf ŋŋ moc/u);
  assert.equal(correctNuerText("Yecu c[v Ben[df"), "Yecu cŋɛ Benŋdf");

  const rawPdfVerse = `Busyf fn duqqp in j[[l ksnf kf
wedan r==l nhial, Jfn cf x[ moc
dit; f dit m2 g[[y naath. F dit m2
g[[y naath fn min b[ kft x[n c[ Jf
n]v pusny, Jfn cf x[ moc dit; f dit
m2 g[[y naath.`;
  const correctedPdfVerse = `Buɔyɛ ɛn duɔ̲ɔ̲p in jääl kɔnɛ kɛ
wedan ro̲o̲l nhial, Jɛn cɛ ɣä moc
dit; ɛ dit mi̲ gääy naath. Ɛ dit mi̲
gääy naath ɛn min bä kɛt ɣän cä Jɛ
nöŋ puɔny, Jɛn cɛ ɣä moc dit; ɛ dit
mi̲ gääy naath.`;
  assert.equal(correctNuerText(rawPdfVerse, "new"), correctedPdfVerse);
  assert.notEqual(correctNuerText(rawPdfVerse, "old"), correctedPdfVerse);

  const rawPdfStanza = `Kf x]] caa x[ k[n /c[n b2 lf l2w /c2
ksn b2lf d[k piny, Jfn cf x[ moc
dit; f dit m2 g[[y naath. Kfn n2n
tqtq rfy muqqn in gsaa b2 ksn kft n2
diit, Jfn cf x[ moc dit; f dit m2
g[[y naath.`;
  assert.equal(correctNuerText(rawPdfStanza, "new"), `Kɛ ɣöö caa ɣä kän /cän bi̲ lɛ li̲w /ci̲
kɔn bi̲lɛ däk piny, Jɛn cɛ ɣä moc
dit; ɛ dit mi̲ gääy naath. Kɛn ni̲n
tɔ̲tɔ̲ rɛy muɔ̲ɔ̲n in gɔaa bi̲ kɔn kɛt ni̲
diit, Jɛn cɛ ɣä moc dit; ɛ dit mi̲
gääy naath.`);

  const encodedGlyphs = "Jfn cf x[ 2 s 1 f q v k;n [ \\ o X =";
  assert.equal(correctNuerText(encodedGlyphs, "new"),
    "Jɛn cɛ ɣä i̲ ɔ ë ɛ ɔ̲ ŋ ka̲n ä ɛ̈ ö ɣ o̲");
  assert.equal(correctNuerText("2 s 1 f q v k;n [ \\ o X =", "new"),
    "i̲ ɔ ë ɛ ɔ̲ ŋ ka̲n ä ɛ̈ ö ɣ o̲");
  assert.equal(correctNuerText("B2 Kɔn J1k kɛ Ruqnwaav", "new"),
    "Bi̲ Kɔn Jëk kɛ Ruɔ̲nwaaŋ");
  assert.equal(correctNuerText("Bë Kɔn Ja̲k kɛ Ruqnwaav", "new"),
    "Bi̲ Kɔn Jëk kɛ Ruɔ̲nwaaŋ");
  assert.equal(correctNuerText("Bë Kɔn Ja̲k kɛ Ruqnwaav", "old"),
    "Bë Kɔn Ja̲k kɛ Ruqnwaav");
});

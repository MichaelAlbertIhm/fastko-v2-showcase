# Fastko Open Korean morphology and downstream data assets

These adapted data assets are offered under [Creative Commons Attribution-ShareAlike 4.0 International](https://creativecommons.org/licenses/by-sa/4.0/). Retain attribution, the license and change notices, license adaptations under the same terms, and do not impose additional restrictions. No endorsement is implied. The data are supplied as is, without warranties. This notice does not grant rights in third-party text or in any software.

## Sources and credit

- [UD Korean GSD](https://github.com/UniversalDependencies/UD_Korean-GSD/tree/e2f8773ea4c778157621e977155c8cf9c2298fc5), Google and UD annotation contributors Ryan McDonald, Joakim Nivre, Daniel Zeman, Jinho Choi, Na-Rae Han, Jena Hwang and Jayeol Chun. Original contributors Adam LaMontagne, Milan Souček, Timo Järvinen and Alessandra Radici. McDonald et al., [Universal Dependency Annotation for Multilingual Parsing](https://aclanthology.org/P13-2017/), ACL 2013. The annotation license does not grant rights to underlying sentences. Google disclaims ownership and warranties. No sentence corpus is included.
- [UD Korean Kaist](https://github.com/UniversalDependencies/UD_Korean-Kaist/tree/74e5160f7665478efca4f779560c6b6cb7e3c16f), Jinho Choi, Na-Rae Han, Jena Hwang and Jayeol Chun. Original treebank contributor Key-Sun Choi. For both UD resources see Jayeol Chun, Na-Rae Han, Jena D. Hwang and Jinho D. Choi, *Building Universal Dependency Treebanks in Korean*, LREC 2018. The public UD edition alone was used.
- [KLUE Consortium, Park et al. (2021)](https://github.com/KLUE-benchmark/KLUE), *KLUE: Korean Language Understanding Evaluation*, [NER and DP](https://huggingface.co/datasets/klue/klue/tree/349481ec73fff722f88e0453ca05c77a447d967c). Refer to the accompanying sources.lock for file digests, licenses, revision IDs and original source links.

## Changes

Fastko Open Dictionary project, 2026-12-18. We removed training examples matching held-out sentences, normalized annotated forms, mapped tags, derived stem and inflection entries, extracted selected entity names, estimated lexical and context costs, and compiled and compressed a new dictionary. We converted training labels and fitted and quantized NER and dependency models using this dictionary. Evaluation splits supplied no vocabulary, training labels or cost observations. The two models require the exact open-ccbysa4.fkv2 identified by SHA256SUMS.txt. No original software, validation corpus or sentence files are included.

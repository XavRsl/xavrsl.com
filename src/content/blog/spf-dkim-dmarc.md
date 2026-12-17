---
title: "SPF, DKIM, DMARC : empêchez qu'on écrive au nom de votre association"
seoTitle: "SPF, DKIM, DMARC : le guide pour les associations"
description: "Sans trois petits réglages, n'importe qui peut envoyer un e-mail avec votre adresse. Ce qu'ils font, comment les vérifier et les installer."
topic: Sécurité
date: 2026-12-17
order: 9
---

Votre trésorière reçoit un e-mail de la présidente : « Peux-tu faire ce virement aujourd'hui ? Je suis en réunion. » L'adresse est la bonne. Pourtant, la présidente n'a rien envoyé.

L'e-mail a été inventé à une époque où tout le monde se faisait confiance. Par défaut, écrire une fausse adresse d'expéditeur est aussi facile que d'écrire un faux nom au dos d'une enveloppe.

En décembre 2026, j'ai regardé les réglages publics de 52 associations et fondations : **44 ne bloquent pas ces faux messages**.

## Trois réglages qui travaillent ensemble

<figure class="schema">
<figcaption>Imaginez que vos e-mails sont des lettres.</figcaption>
<ul>
<li><b>SPF</b>La liste des facteurs autorisés à livrer votre courrier.</li>
<li><b>DKIM</b>Le sceau sur l'enveloppe. Il prouve que la lettre n'a pas été modifiée.</li>
<li><b>DMARC</b>La consigne : que faire si le facteur et le sceau sont faux ?</li>
</ul>
</figure>

**SPF** est une liste des services qui ont le droit d'envoyer des e-mails pour vous : Google, Microsoft, votre outil de newsletter.

**DKIM** ajoute une signature invisible à chaque message. Le destinataire vérifie qu'elle vient bien de votre domaine.

**DMARC** relie les deux. Il vérifie que l'adresse affichée correspond bien à SPF ou à DKIM, et donne la consigne si ce n'est pas le cas. Sans lui, les messageries voient le problème mais décident seules quoi faire.

Ces réglages sont de simples lignes de texte, ajoutées chez le fournisseur de votre nom de domaine. Ils ne coûtent rien.

## DMARC a trois niveaux

| Niveau | Effet sur un faux message |
|---|---|
| `p=none` | Rien. Vous recevez des rapports, mais le message peut arriver. |
| `p=quarantine` | Il va dans les indésirables. |
| `p=reject` | Il est refusé. |

Beaucoup d'associations s'arrêtent à `none` et se croient protégées. C'est une étape d'observation, pas une protection.

## C'est aussi une question de livraison

Ces réglages ne servent pas qu'à bloquer les faux. Ils aident vos vrais messages à arriver.

Depuis février 2024, [Gmail demande SPF ou DKIM](https://support.google.com/mail/answer/81126?hl=fr) à tous les expéditeurs. À partir de 5 000 messages par jour vers Gmail, il faut les trois. [Yahoo](https://senders.yahooinc.com/best-practices/) a des règles proches. Sans cela, vos convocations et vos reçus fiscaux risquent de finir dans les indésirables.

## Vérifier en deux minutes

1. Depuis votre adresse d'association, envoyez un e-mail à une adresse Gmail.
2. Sur un ordinateur, ouvrez-le dans Gmail, cliquez sur les trois points, puis sur **« Afficher l'original »**.
3. En haut, vous devez voir **PASS** à côté de SPF, DKIM et DMARC.

Cela montre que vos vrais messages passent. Pour savoir si les faux sont bloqués, regardez le niveau DMARC avec le test gratuit [internet.nl](https://internet.nl/test-mail/) (en anglais).

## Installer, sans perdre de messages

L'ordre est important. Si vous bloquez trop vite, vous pouvez bloquer vos propres e-mails.

1. **Faites la liste de tout ce qui envoie des e-mails avec votre adresse** : messagerie, newsletter, formulaire du site, outil de dons, facturation. C'est l'étape qu'on oublie le plus souvent.
2. **Réglez SPF.** Une seule ligne SPF par domaine, qui contient tous ces services. Avec deux lignes SPF, le contrôle échoue.
3. **Activez DKIM** dans chaque outil. Cherchez « authentifier mon domaine » dans ses réglages.
4. **Attendez 48 heures**, puis ajoutez DMARC au niveau `none`, avec une adresse pour recevoir les rapports : `v=DMARC1; p=none; rua=mailto:dmarc@votre-asso.org`
5. **Lisez les rapports** pendant deux à quatre semaines. Ils sont peu lisibles : un outil gratuit ou votre prestataire peut les résumer. Un service légitime échoue ? Corrigez-le.
6. **Passez à `quarantine`, puis à `reject`.**

Les guides officiels : [Google Workspace](https://knowledge.workspace.google.com/admin/security/recommended-dmarc-rollout?hl=fr) et [Microsoft 365](https://learn.microsoft.com/fr-fr/defender-office-365/email-authentication-dmarc-configure).

Vous avez un ancien nom de domaine qui n'envoie jamais d'e-mail ? Protégez-le aussi : un faux message peut partir de là. Dans ce cas, vous pouvez passer à `reject` directement.

## Ce que DMARC ne bloque pas

- **Une adresse qui ressemble à la vôtre** : `votre-asso.org` devient `votre-asso.net` ou `votre-ass0.org`.
- **Un nom affiché trompeur** : « Claire, présidente », avec une adresse Gmail inconnue derrière.
- **Une vraie boîte mail piratée.** Le message est alors authentique. La [double authentification](/blog/gestionnaire-mots-de-passe/) réduit ce risque.

En 2020, une association britannique de logement a annoncé avoir perdu **932 000 livres**. Les escrocs avaient imité le domaine et les adresses d'un prestataire, et recréé une fausse conversation. La réponse à ce type d'arnaque est humaine autant que technique. [Source : Civil Society](https://www.civilsociety.co.uk/news/charity-loses-nearly-1m-after-sophisticated-cyber-fraud.html)

## La règle du coup de fil

Écrivez cette règle et partagez-la avec toute l'équipe :

- Un nouvel IBAN ou un virement urgent se confirme **par téléphone**, à un numéro que vous avez déjà. Jamais celui du message.
- Au-dessus d'un certain montant, **deux personnes** valident.
- Personne ne sera critiqué pour avoir vérifié, même auprès de la présidence.

> **À retenir**
>
> SPF et DKIM prouvent que vos messages sont vrais. DMARC bloque les faux, mais seulement à partir de `quarantine`. Et pour l'argent, on appelle toujours.

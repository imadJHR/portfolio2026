# Demandes de devis avec Zoho Mail

Le formulaire FR/EN envoie un email HTML et une version texte à
`contact@nemsimedia.ma` via `POST /api/devis`. L’expéditeur est le compte
SMTP Zoho authentifié. Le client est placé dans `Reply-To` : « Répondre »
dans Zoho ouvre donc une réponse au client.

## Configuration privée

1. Copier `.env.example` vers `.env.local` si ce fichier n’existe pas encore.
2. Dans Zoho Mail, ouvrir les paramètres du compte et les détails de configuration
   des serveurs. Copier le **serveur SMTP sortant exact** dans `ZOHO_SMTP_HOST`.
   Il dépend du forfait et du centre de données.
3. Renseigner `ZOHO_SMTP_USER` avec `contact@nemsimedia.ma`, puis
   `ZOHO_SMTP_PASSWORD` avec le mot de passe d’application Zoho lorsque requis.
   Ne pas envoyer ce secret dans un chat ni le committer.
4. Utiliser le port `465` (TLS direct), ou `587` (STARTTLS obligatoire).
5. Vérifier que `QUOTE_TO_EMAIL=contact@nemsimedia.ma`, puis relancer le serveur.
6. Sur l’hébergement de production, définir les mêmes variables dans les paramètres
   privés du projet puis redéployer. L’hébergement doit autoriser le SMTP sortant.

Le mot de passe ne doit jamais être placé dans une variable `NEXT_PUBLIC_`.
Si le SMTP n’est pas configuré, l’API retourne `503` : le formulaire conserve
les données et affiche une erreur, sans annoncer un envoi réussi.

## Vérification de réception

Après configuration, envoyer une demande de test depuis `/fr/devis` avec une
adresse client accessible. Vérifier dans Zoho la boîte de réception, les indésirables,
le rendu de l’email et la destination de « Répondre ». Vérifier également SPF/DKIM
dans l’administration du domaine Zoho. La réponse de succès indique que le SMTP a
accepté le destinataire ; elle ne prouve pas la livraison finale en boîte de réception.

## Comportement

- Email requis, nom et téléphone vérifiés, besoin de 10 à 6 000 caractères.
- Services et options Windows validés côté serveur à partir du catalogue partagé.
- Échappement HTML de toutes les données saisies ; destinataire configuré côté serveur.
- Envoi unique tant que la requête du navigateur est en cours ; données conservées
  en cas d’erreur. En cas d’interruption réseau, vérifier la boîte avant de réessayer.
- Champ piège antispam et limite de 5 tentatives valides par IP sur 15 minutes,
  **par processus serveur**. Pour plusieurs instances, ajouter une limitation partagée
  au niveau de l’hébergeur ; `x-forwarded-for` doit être normalisé par le proxy.
- Les formulaires de contact et les liens WhatsApp existants gardent leur comportement.

Documentation officielle :
- https://www.zoho.com/mail/help/zoho-smtp.html
- https://nodemailer.com/smtp

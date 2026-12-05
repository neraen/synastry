/**
 * Legal Texts Constants
 * GDPR compliant legal content for Lunestia
 */

const TODAY_DATE = '13 juin 2026';

export const privacyPolicyText = {
    title: 'Politique de Confidentialité',
    lastUpdate: `Dernière mise à jour : ${TODAY_DATE}`,
    sections: [
        {
            title: 'Introduction',
            content: `Lunestia respecte la vie privée de ses utilisateurs et s'engage à protéger les données personnelles collectées via l'application.`,
        },
        {
            title: '1. Données collectées',
            content: `Nous pouvons collecter les informations suivantes :

• Adresse email
• Date de naissance
• Heure de naissance
• Lieu de naissance
• Apparence d'avatar choisie (féminine ou masculine), utilisée uniquement pour personnaliser les pronoms employés par l'assistant et l'illustration affichée
• Préférences utilisateur
• Données d'utilisation de l'application

Le choix de l'apparence de l'avatar est une simple préférence de personnalisation. Il est facultatif, ne constitue pas une déclaration de sexe ou d'identité de genre, et n'est pas traité comme une donnée sensible au sens de l'article 9 du RGPD.

Ces informations sont nécessaires pour générer les analyses astrologiques et améliorer l'expérience utilisateur.`,
        },
        {
            title: '2. Utilisation des données',
            content: `Les données collectées sont utilisées pour :

• Générer les analyses astrologiques
• Améliorer les fonctionnalités de l'application
• Personnaliser l'expérience utilisateur
• Assurer la sécurité de l'application`,
        },
        {
            title: '3. Intelligence Artificielle',
            content: `Certaines analyses fournies dans l'application sont générées à l'aide de systèmes d'intelligence artificielle.

Les données nécessaires à ces analyses peuvent être traitées par des prestataires techniques.`,
        },
        {
            title: '4. Partage des données',
            content: `Les données personnelles ne sont jamais vendues.

Certaines données peuvent être traitées par des prestataires techniques nécessaires au fonctionnement de l'application (hébergement, services d'intelligence artificielle).`,
        },
        {
            title: '5. Conservation des données',
            content: `Les données sont conservées uniquement pendant la durée nécessaire à la fourniture du service.`,
        },
        {
            title: '6. Droits des utilisateurs',
            content: `Conformément au RGPD, les utilisateurs disposent des droits suivants :

• Droit d'accès
• Droit de rectification
• Droit de suppression
• Droit à la limitation du traitement

Les utilisateurs peuvent supprimer leur compte directement depuis l'application.`,
        },
        {
            title: '7. Contact',
            content: `Pour toute question relative à la confidentialité :

contact@lunestia.app`,
        },
    ],
};

export const termsOfServiceText = {
    title: "Conditions Générales d'Utilisation",
    lastUpdate: `Dernière mise à jour : 13 juin 2026`,
    sections: [
        {
            title: '1. Objet',
            content: `Les présentes Conditions Générales d'Utilisation (ci-après « CGU ») régissent l'accès et l'utilisation de l'application mobile Lunestia (ci-après « l'Application »), éditée par Clément Silvestre, développeur indépendant domicilié en France (ci-après « l'Éditeur »).

En créant un compte ou en utilisant l'Application, l'utilisateur accepte sans réserve les présentes CGU.`,
        },
        {
            title: '2. Description du service',
            content: `Lunestia est une application d'astrologie proposant notamment :

• Le calcul et l'affichage de thèmes natals (carte du ciel) ;
• Des horoscopes personnalisés ;
• Des analyses de compatibilité astrologique (synastrie) ;
• Un calendrier de transits planétaires ;
• Un assistant conversationnel (Lyra) fournissant des interprétations astrologiques ;
• Un outil interactif de visualisation des transits au fil du temps (Miroir Temporel).`,
        },
        {
            title: '3. Nature des contenus (avertissement)',
            content: `Les analyses, interprétations et contenus astrologiques fournis par l'Application sont proposés à titre de divertissement et de développement personnel uniquement.

Ils sont générés en partie par des technologies d'intelligence artificielle et ne constituent en aucun cas :

• Des conseils médicaux, psychologiques ou thérapeutiques ;
• Des conseils financiers, juridiques ou professionnels ;
• Des prédictions fiables ou scientifiquement fondées ;
• Un substitut à l'avis d'un professionnel qualifié.

L'utilisateur reconnaît que l'astrologie est une pratique symbolique et interprétative. Toute décision prise sur la base des contenus de l'Application relève de la seule responsabilité de l'utilisateur.`,
        },
        {
            title: '4. Création de compte et données personnelles',
            content: `L'utilisation de certaines fonctionnalités nécessite la création d'un compte. L'inscription et la connexion s'effectuent exclusivement via un service d'authentification tiers : « Se connecter avec Google » ou « Se connecter avec Apple ». Aucun mot de passe n'est créé ni stocké par l'Éditeur.

L'utilisateur est responsable de l'exactitude des informations fournies (notamment la date, l'heure et le lieu de naissance, nécessaires au calcul astrologique).

Le traitement des données personnelles est décrit dans la Politique de Confidentialité, accessible depuis l'Application. L'Éditeur s'engage à respecter le Règlement Général sur la Protection des Données (RGPD) et la réglementation CNIL applicable.

Les données de naissance collectées pour le calcul astrologique sont considérées comme des données sensibles au sens de l'article 9 du RGPD. Leur traitement repose sur le consentement explicite de l'utilisateur, recueilli lors de la saisie de ces informations.`,
        },
        {
            title: "5. Utilisation de l'intelligence artificielle",
            content: `Certaines fonctionnalités de l'Application (notamment Lyra et les interprétations personnalisées) utilisent des modèles d'intelligence artificielle pour générer du contenu.

L'utilisateur est informé que :

• Les réponses générées par l'IA peuvent contenir des inexactitudes ou des approximations ;
• Le contenu généré ne reflète pas une opinion personnelle et ne doit pas être interprété comme un conseil ;
• L'Éditeur met en œuvre des mécanismes de modération et de cadrage des réponses, mais ne peut garantir l'absence totale d'erreurs.`,
        },
        {
            title: '6. Abonnement et achats intégrés',
            content: `L'Application propose une offre gratuite (fonctionnalités de base) et une offre Premium accessible par abonnement.

Abonnement Premium :

• Prix : 7,99 € par mois (ou le prix affiché au moment de la souscription, pouvant varier selon le pays et la devise) ;
• Le paiement est effectué via l'App Store (Apple) ou le Google Play Store (Google), selon la plateforme utilisée ;
• L'abonnement se renouvelle automatiquement à chaque échéance, sauf résiliation par l'utilisateur ;
• La résiliation prend effet à la fin de la période en cours déjà payée.

Résiliation de l'abonnement :

• Sur iOS : Réglages > identifiant Apple > Abonnements > Lunestia > Annuler ;
• Sur Android : Google Play Store > Paiements et abonnements > Abonnements > Lunestia > Annuler.

L'utilisateur peut restaurer ses achats à tout moment depuis les paramètres de l'Application.

Aucun remboursement ne sera effectué pour une période d'abonnement déjà entamée, conformément aux conditions des stores respectifs.`,
        },
        {
            title: "7. Utilisation de l'Application",
            content: `L'utilisateur s'engage à utiliser l'Application conformément aux lois applicables et aux présentes CGU. Il est notamment interdit de :

• Utiliser l'Application à des fins illicites ou frauduleuses ;
• Tenter d'accéder aux systèmes ou données de manière non autorisée ;
• Reproduire, modifier ou distribuer le contenu de l'Application sans autorisation ;
• Utiliser l'assistant Lyra pour générer du contenu nuisible, haineux ou illégal.`,
        },
        {
            title: '8. Propriété intellectuelle',
            content: `L'ensemble des contenus de l'Application (textes, graphismes, icônes, images, logiciels, bases de données, algorithmes de calcul astrologique) est protégé par les lois sur la propriété intellectuelle et reste la propriété exclusive de l'Éditeur.

Les interprétations générées par l'IA dans le cadre de l'utilisation normale de l'Application sont mises à disposition de l'utilisateur pour son usage personnel uniquement.`,
        },
        {
            title: '9. Limitation de responsabilité',
            content: `L'Éditeur met tout en œuvre pour assurer la disponibilité et le bon fonctionnement de l'Application, sans toutefois pouvoir garantir une disponibilité continue ou l'absence d'erreurs.

L'Éditeur ne peut être tenu responsable :

• Des décisions prises par l'utilisateur sur la base des contenus de l'Application ;
• Des interruptions de service liées à des opérations de maintenance ou à des circonstances hors de son contrôle ;
• Des contenus générés par l'intelligence artificielle qui pourraient être inexacts ou incomplets ;
• De tout dommage indirect résultant de l'utilisation de l'Application.`,
        },
        {
            title: '10. Résiliation de compte',
            content: `L'utilisateur peut supprimer son compte à tout moment depuis les paramètres de l'Application. La suppression entraîne l'effacement définitif des données personnelles associées, conformément à la Politique de Confidentialité.

La suppression du compte ne résilie pas automatiquement un abonnement en cours. L'utilisateur doit résilier son abonnement séparément auprès de l'App Store ou du Google Play Store avant de supprimer son compte.`,
        },
        {
            title: '11. Modification des CGU',
            content: `L'Éditeur se réserve le droit de modifier les présentes CGU à tout moment. Les utilisateurs seront informés de toute modification substantielle via l'Application. La poursuite de l'utilisation de l'Application après notification vaut acceptation des nouvelles conditions.`,
        },
        {
            title: '12. Droit applicable et litiges',
            content: `Les présentes CGU sont régies par le droit français. En cas de litige, les parties s'efforceront de trouver une solution amiable. À défaut, les tribunaux compétents du ressort du domicile de l'Éditeur seront compétents.`,
        },
        {
            title: '13. Contact',
            content: `Pour toute question relative aux présentes CGU, l'utilisateur peut contacter l'Éditeur à l'adresse suivante : contact@lunestia.app`,
        },
    ],
};

export const legalNoticeText = {
    title: 'Mentions Légales',
    lastUpdate: `Dernière mise à jour : 16 mai 2026`,
    sections: [
        {
            title: 'Éditeur',
            content: `L'application Lunestia est éditée par :

Clément Silvestre, développeur indépendant domicilié en France

Email : contact@lunestia.app`,
        },
        {
            title: 'Directeur de la publication',
            content: `Clément Silvestre`,
        },
        {
            title: 'Hébergement',
            content: `Les données de l'application sont hébergées par :

OVH SAS
2 rue Kellermann
59100 Roubaix, France`,
        },
        {
            title: 'Propriété intellectuelle',
            content: `Tous les éléments de l'application (code, interface, contenu) sont protégés par le droit de la propriété intellectuelle.`,
        },
    ],
};

export const aiDisclaimerText = `Les analyses astrologiques fournies par cette application sont destinées uniquement à des fins de divertissement.`;

export const consentText = {
    prefix: "J'accepte les ",
    termsLink: "Conditions d'utilisation",
    separator: ' et la ',
    privacyLink: 'Politique de confidentialité',
};

export const deleteAccountText = {
    title: 'Supprimer le compte',
    warning: 'La suppression de votre compte entraînera la suppression définitive de toutes vos données. Cette action est irréversible.',
    confirm: 'Confirmer la suppression',
    cancel: 'Annuler',
};

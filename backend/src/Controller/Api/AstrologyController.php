<?php

namespace App\Controller\Api;

use App\Entity\User;
use App\Repository\NatalChartRepository;
use App\Repository\SynastryHistoryRepository;
use App\Service\AstrologyService;
use App\Service\PromptLocaleService;
use Psr\Log\LoggerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Annotation\Route;

#[Route('/api/astrology')]
class AstrologyController extends AbstractController
{
    public function __construct(
        private AstrologyService $astrologyService,
        private NatalChartRepository $natalChartRepository,
        private SynastryHistoryRepository $synastryHistoryRepository,
        private LoggerInterface $logger,
    ) {}

    /**
     * Get locale from request Accept-Language header
     */
    private function getLocaleFromRequest(Request $request): string
    {
        $acceptLanguage = $request->headers->get('Accept-Language', 'fr');
        $localeService = new PromptLocaleService();
        return $localeService->normalizeLocale($acceptLanguage);
    }

    /** Static mapping: English sign id (lowercase) → element / rulers / affinities */
    private const SIGN_DATA = [
        'aries'       => ['element' => 'Feu',   'rulers' => ['Mars'],               'affinities' => ['Leo', 'Sagittarius']],
        'taurus'      => ['element' => 'Terre', 'rulers' => ['Vénus'],              'affinities' => ['Cancer', 'Scorpio']],
        'gemini'      => ['element' => 'Air',   'rulers' => ['Mercure'],            'affinities' => ['Libra', 'Aquarius']],
        'cancer'      => ['element' => 'Eau',   'rulers' => ['Lune'],               'affinities' => ['Taurus', 'Pisces']],
        'leo'         => ['element' => 'Feu',   'rulers' => ['Soleil'],             'affinities' => ['Libra', 'Sagittarius']],
        'virgo'       => ['element' => 'Terre', 'rulers' => ['Mercure'],            'affinities' => ['Taurus', 'Scorpio']],
        'libra'       => ['element' => 'Air',   'rulers' => ['Vénus'],              'affinities' => ['Leo', 'Sagittarius']],
        'scorpio'     => ['element' => 'Eau',   'rulers' => ['Mars', 'Pluton'],     'affinities' => ['Cancer', 'Pisces']],
        'sagittarius' => ['element' => 'Feu',   'rulers' => ['Jupiter'],            'affinities' => ['Aries', 'Libra']],
        'capricorn'   => ['element' => 'Terre', 'rulers' => ['Saturne'],            'affinities' => ['Taurus', 'Scorpio']],
        'aquarius'    => ['element' => 'Air',   'rulers' => ['Saturne', 'Uranus'],  'affinities' => ['Gemini', 'Sagittarius']],
        'pisces'      => ['element' => 'Eau',   'rulers' => ['Jupiter', 'Neptune'], 'affinities' => ['Cancer', 'Scorpio']],
    ];

    /**
     * Calculate user's natal chart
     */
    #[Route('/natal-chart', name: 'api_natal_chart', methods: ['GET'])]
    public function getNatalChart(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $this->getUser();

        if (!$user->hasBirthProfile()) {
            return $this->json([
                'error' => 'Please complete your birth profile first'
            ], Response::HTTP_BAD_REQUEST);
        }

        $forceRecalculate = $request->query->getBoolean('refresh', false);
        $result = $this->astrologyService->calculateNatalChart($user, $forceRecalculate);

        if (!$result['success']) {
            return $this->json([
                'error' => $result['error']
            ], Response::HTTP_INTERNAL_SERVER_ERROR);
        }

        // Enrich with static sun sign data (element, rulers, affinities)
        $sunSign = strtolower(preg_replace('/[^a-zA-Z]/', '', $result['chart']['planetaryPositions']['Sun']['Sign'] ?? ''));
        if (isset(self::SIGN_DATA[$sunSign])) {
            $result['sunSignData'] = self::SIGN_DATA[$sunSign];
        }

        return $this->json($result);
    }

    /**
     * Ciel de naissance : positions des astres sur la voûte céleste (« Ton Ciel »)
     */
    #[Route('/sky', name: 'api_birth_sky', methods: ['GET'])]
    public function getBirthSky(): JsonResponse
    {
        /** @var User $user */
        $user = $this->getUser();

        if (!$user->hasBirthProfile()) {
            return $this->json([
                'error' => 'Please complete your birth profile first'
            ], Response::HTTP_BAD_REQUEST);
        }

        $result = $this->astrologyService->getBirthSky($user);

        if (!$result['success']) {
            return $this->json([
                'error' => $result['error']
            ], Response::HTTP_INTERNAL_SERVER_ERROR);
        }

        return $this->json($result);
    }

    /**
     * Ton Ciel : enregistre les astres trouvés et/ou le nom de la constellation
     */
    #[Route('/sky/progress', name: 'api_birth_sky_progress', methods: ['PUT'])]
    public function saveSkyProgress(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $this->getUser();
        $data = json_decode($request->getContent(), true);

        if (!is_array($data)) {
            return $this->json(['error' => 'Invalid JSON payload'], Response::HTTP_BAD_REQUEST);
        }

        $discovered = $data['discovered'] ?? null;
        $name = $data['constellationName'] ?? null;

        if (($discovered !== null && !is_int($discovered)) || ($name !== null && !is_string($name))) {
            return $this->json(['error' => 'Invalid payload'], Response::HTTP_BAD_REQUEST);
        }

        $result = $this->astrologyService->saveSkyProgress($user, $discovered, $name);

        if (!$result['success']) {
            return $this->json(['error' => $result['error']], Response::HTTP_BAD_REQUEST);
        }

        return $this->json($result);
    }

    /**
     * Ciel à deux : astres d'un partenaire de l'historique, à superposer à son propre ciel
     */
    #[Route('/sky/partner/{historyId}', name: 'api_partner_sky', methods: ['GET'], requirements: ['historyId' => '\\d+'])]
    public function getPartnerSky(int $historyId): JsonResponse
    {
        /** @var User $user */
        $user = $this->getUser();

        $result = $this->astrologyService->getPartnerSky($user, $historyId);

        if (!$result['success']) {
            return $this->json(['error' => $result['error']], Response::HTTP_NOT_FOUND);
        }

        return $this->json($result);
    }

    /**
     * Get short personality summary (Sun, Moon, Ascendant) — free, cached 90 days
     */
    #[Route('/natal-chart/summary', name: 'api_natal_chart_summary', methods: ['GET'])]
    public function getNatalChartSummary(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $this->getUser();

        $locale = $this->getLocaleFromRequest($request);
        $this->astrologyService->setLocale($locale);

        if (!$user->hasBirthProfile()) {
            return $this->json([
                'success' => false,
                'error' => $locale === 'en' ? 'Please complete your birth profile first' : 'Veuillez compléter votre profil de naissance',
            ], Response::HTTP_BAD_REQUEST);
        }

        $result = $this->astrologyService->getNatalChartSummary($user);

        if (!$result['success']) {
            return $this->json($result, Response::HTTP_INTERNAL_SERVER_ERROR);
        }

        return $this->json($result);
    }

    /**
     * Get AI interpretation of natal chart
     */
    #[Route('/natal-chart/interpretation', name: 'api_natal_chart_interpretation', methods: ['GET'])]
    public function getNatalChartInterpretation(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $this->getUser();

        // Get locale from request
        $locale = $this->getLocaleFromRequest($request);
        $this->astrologyService->setLocale($locale);

        if (!$user->hasBirthProfile()) {
            $errorMessage = $locale === 'en'
                ? 'Please complete your birth profile first'
                : 'Veuillez compléter votre profil de naissance';
            return $this->json([
                'error' => $errorMessage
            ], Response::HTTP_BAD_REQUEST);
        }

        $result = $this->astrologyService->getNatalChartInterpretation($user);

        if (!$result['success']) {
            return $this->json([
                'error' => $result['error']
            ], Response::HTTP_INTERNAL_SERVER_ERROR);
        }

        return $this->json($result);
    }

    /**
     * Get AI explanation for a single natal planet placement (cached 90 days)
     */
    #[Route('/natal-chart/planet-interpretation/{planet}', name: 'api_natal_planet_interpretation', methods: ['GET'])]
    public function getPlanetInterpretation(Request $request, string $planet): JsonResponse
    {
        /** @var User $user */
        $user = $this->getUser();

        $locale = $this->getLocaleFromRequest($request);
        $this->astrologyService->setLocale($locale);

        if (!$user->hasBirthProfile()) {
            return $this->json(['success' => false, 'error' => 'No birth profile'], Response::HTTP_BAD_REQUEST);
        }

        // Sanitize planet name
        $planet = preg_replace('/[^a-zA-Z]/', '', $planet);

        $result = $this->astrologyService->getPlanetInterpretation($user, $planet);

        if (!$result['success']) {
            return $this->json($result, Response::HTTP_INTERNAL_SERVER_ERROR);
        }

        return $this->json($result);
    }

    /**
     * Get short personality summary for a partner stored in synastry history.
     * Cached 90 days per entry + locale.
     */
    #[Route('/partner-summary/{historyId}', name: 'api_partner_summary', methods: ['GET'])]
    public function getPartnerSummary(int $historyId, Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $this->getUser();

        $locale = $this->getLocaleFromRequest($request);
        $this->astrologyService->setLocale($locale);

        $history = $this->synastryHistoryRepository->findOneByUserAndId($user, $historyId);
        if (!$history) {
            return $this->json(['success' => false, 'error' => 'Not found'], Response::HTTP_NOT_FOUND);
        }

        $partnerPositions = $history->getPartnerPositions();
        if (empty($partnerPositions)) {
            return $this->json(['success' => false, 'error' => 'No partner positions available'], Response::HTTP_UNPROCESSABLE_ENTITY);
        }

        $result = $this->astrologyService->getPartnerNatalSummary(
            $history->getPartnerName(),
            $history->getPartnerBirthData(),
            $partnerPositions,
            $historyId
        );

        if (!$result['success']) {
            return $this->json($result, Response::HTTP_INTERNAL_SERVER_ERROR);
        }

        return $this->json([
            'success'       => true,
            'partnerName'   => $history->getPartnerName(),
            'partnerGender' => $history->getPartnerGender(),
            'positions'     => $partnerPositions,
            'synthesis'     => $result['synthesis'],
        ]);
    }

    /**
     * Calculate synastry v2 — new structured JSON format with planet/sign glyphs
     */
    #[Route('/synastry-v2', name: 'api_synastry_v2', methods: ['POST'])]
    public function calculateSynastryV2(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $this->getUser();

        $locale = $this->getLocaleFromRequest($request);
        $this->astrologyService->setLocale($locale);

        if (!$user->hasBirthProfile()) {
            return $this->json([
                'error' => $locale === 'en' ? 'Please complete your birth profile first' : 'Veuillez compléter votre profil de naissance',
            ], Response::HTTP_BAD_REQUEST);
        }

        $data = json_decode($request->getContent(), true);
        if (!$data) {
            return $this->json(['error' => 'Invalid JSON payload'], Response::HTTP_BAD_REQUEST);
        }

        $requiredFields = ['partnerName', 'birthDate', 'birthCity', 'latitude', 'longitude'];
        foreach ($requiredFields as $field) {
            if (empty($data[$field])) {
                return $this->json(['error' => "Field '$field' is required"], Response::HTTP_BAD_REQUEST);
            }
        }

        try {
            $birthDate = new \DateTime($data['birthDate']);
        } catch (\Exception $e) {
            return $this->json(['error' => 'Invalid birth date format'], Response::HTTP_BAD_REQUEST);
        }

        $hours = 12; $minutes = 0; $seconds = 0;
        if (!empty($data['birthTime'])) {
            $timeParts = explode(':', $data['birthTime']);
            $hours   = (int) ($timeParts[0] ?? 12);
            $minutes = (int) ($timeParts[1] ?? 0);
            $seconds = (int) ($timeParts[2] ?? 0);
        }

        $partnerBirthData = [
            'year' => (int) $birthDate->format('Y'),
            'month' => (int) $birthDate->format('m'),
            'day' => (int) $birthDate->format('d'),
            'hours' => $hours, 'minutes' => $minutes, 'seconds' => $seconds,
            'latitude' => (float) $data['latitude'],
            'longitude' => (float) $data['longitude'],
            'timezone' => (float) ($data['timezone'] ?? 0),
            'timezoneName' => $data['timezoneName'] ?? null,
            'birthDate' => $birthDate,
        ];

        // Free users: 1 compatibility analysis (same rule as /synastry). The app
        // already shows the Premium button when it gets free_limit_reached.
        if (!$user->isPremium()) {
            $existingCount = $this->synastryHistoryRepository->countByUser($user);
            if ($existingCount >= 1) {
                return $this->json([
                    'error' => 'free_limit_reached',
                    'message' => $locale === 'en'
                        ? 'You have used your free analysis. Upgrade to Premium for unlimited analyses.'
                        : 'Vous avez utilisé votre analyse gratuite. Passez en Premium pour des analyses illimitées.',
                    'analyses_count' => $existingCount,
                ], Response::HTTP_FORBIDDEN);
            }
        }

        // Optional partner gender (older app builds don't send it; invalid values ignored)
        $partnerGender = in_array($data['partnerGender'] ?? null, ['female', 'male'], true)
            ? $data['partnerGender']
            : null;

        $result = $this->astrologyService->calculateSynastryV2WithExternal(
            $user,
            $data['partnerName'],
            $partnerBirthData,
            $data['question'] ?? null,
            $partnerGender
        );

        if (!$result['success']) {
            // Controlled 500: this never throws, so it would otherwise leave no
            // trace in the logs. Log it explicitly so prod failures are diagnosable.
            $this->logger->error('Synastry V2 calculation failed', [
                'userId' => $user->getId(),
                'partnerName' => $data['partnerName'],
                'error' => $result['error'] ?? 'unknown',
            ]);
            return $this->json(['error' => $result['error']], Response::HTTP_INTERNAL_SERVER_ERROR);
        }

        return $this->json($result);
    }

    /**
     * Calculate synastry with partner's birth data
     */
    #[Route('/synastry', name: 'api_synastry', methods: ['POST'])]
    public function calculateSynastry(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $this->getUser();

        // Get locale from request
        $locale = $this->getLocaleFromRequest($request);
        $this->astrologyService->setLocale($locale);

        if (!$user->hasBirthProfile()) {
            $errorMessage = $locale === 'en'
                ? 'Please complete your birth profile first'
                : 'Veuillez compléter votre profil de naissance';
            return $this->json([
                'error' => $errorMessage
            ], Response::HTTP_BAD_REQUEST);
        }

        // Free users: limit to 1 analysis
        if (!$user->isPremium()) {
            $existingCount = $this->synastryHistoryRepository->countByUser($user);
            if ($existingCount >= 1) {
                return $this->json([
                    'error' => 'free_limit_reached',
                    'message' => $locale === 'en'
                        ? 'You have used your free analysis. Upgrade to Premium for unlimited analyses.'
                        : 'Vous avez utilisé votre analyse gratuite. Passez en Premium pour des analyses illimitées.',
                    'analyses_count' => $existingCount,
                ], Response::HTTP_FORBIDDEN);
            }
        }

        $data = json_decode($request->getContent(), true);

        if (!$data) {
            $errorMessage = $locale === 'en' ? 'Invalid JSON payload' : 'Données JSON invalides';
            return $this->json([
                'error' => $errorMessage
            ], Response::HTTP_BAD_REQUEST);
        }

        // Validate required partner data
        $requiredFields = ['partnerName', 'birthDate', 'birthCity', 'latitude', 'longitude'];
        foreach ($requiredFields as $field) {
            if (empty($data[$field])) {
                return $this->json([
                    'error' => "Field '$field' is required"
                ], Response::HTTP_BAD_REQUEST);
            }
        }

        // Parse partner birth date
        try {
            $birthDate = new \DateTime($data['birthDate']);
        } catch (\Exception $e) {
            return $this->json([
                'error' => 'Invalid birth date format'
            ], Response::HTTP_BAD_REQUEST);
        }

        // Parse optional birth time
        $hours = 12;
        $minutes = 0;
        $seconds = 0;

        if (!empty($data['birthTime'])) {
            $timeParts = explode(':', $data['birthTime']);
            $hours = (int) ($timeParts[0] ?? 12);
            $minutes = (int) ($timeParts[1] ?? 0);
            $seconds = (int) ($timeParts[2] ?? 0);
        }

        $partnerBirthData = [
            'year' => (int) $birthDate->format('Y'),
            'month' => (int) $birthDate->format('m'),
            'day' => (int) $birthDate->format('d'),
            'hours' => $hours,
            'minutes' => $minutes,
            'seconds' => $seconds,
            'latitude' => (float) $data['latitude'],
            'longitude' => (float) $data['longitude'],
            'timezone' => (float) ($data['timezone'] ?? 0),
            'timezoneName' => $data['timezoneName'] ?? null,
            'birthDate' => $birthDate,
        ];

        $question = $data['question'] ?? null;

        // Optional partner gender (older app builds don't send it; invalid values ignored)
        $partnerGender = in_array($data['partnerGender'] ?? null, ['female', 'male'], true)
            ? $data['partnerGender']
            : null;

        $result = $this->astrologyService->calculateSynastryWithExternal(
            $user,
            $data['partnerName'],
            $partnerBirthData,
            $question,
            $partnerGender
        );

        if (!$result['success']) {
            return $this->json([
                'error' => $result['error']
            ], Response::HTTP_INTERNAL_SERVER_ERROR);
        }

        return $this->json($result);
    }

    /**
     * Get synastry history list
     */
    #[Route('/synastry/history', name: 'api_synastry_history', methods: ['GET'])]
    public function getSynastryHistory(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $this->getUser();

        $limit = $request->query->getInt('limit', 50);
        $totalCount = $this->synastryHistoryRepository->countByUser($user);

        if (!$user->isPremium()) {
            $result = $this->astrologyService->getSynastryHistory($user, 1);
            $result['is_limited'] = true;
            $result['total_count'] = $totalCount;
        } else {
            $result = $this->astrologyService->getSynastryHistory($user, $limit);
            $result['is_limited'] = false;
            $result['total_count'] = $totalCount;
        }

        return $this->json($result);
    }

    /**
     * Get a specific synastry history entry
     */
    #[Route('/synastry/history/{id}', name: 'api_synastry_history_detail', methods: ['GET'])]
    public function getSynastryHistoryDetail(int $id): JsonResponse
    {
        /** @var User $user */
        $user = $this->getUser();

        $result = $this->astrologyService->getSynastryHistoryDetail($user, $id);

        if (!$result['success']) {
            return $this->json([
                'error' => $result['error']
            ], Response::HTTP_NOT_FOUND);
        }

        return $this->json($result);
    }

    /**
     * Delete a synastry history entry
     */
    #[Route('/synastry/history/{id}', name: 'api_synastry_history_delete', methods: ['DELETE'])]
    public function deleteSynastryHistory(int $id): JsonResponse
    {
        /** @var User $user */
        $user = $this->getUser();

        $result = $this->astrologyService->deleteSynastryHistory($user, $id);

        if (!$result['success']) {
            return $this->json([
                'error' => $result['error']
            ], Response::HTTP_NOT_FOUND);
        }

        return $this->json($result);
    }
}
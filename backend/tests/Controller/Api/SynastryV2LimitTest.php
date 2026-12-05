<?php

namespace App\Tests\Controller\Api;

use App\Controller\Api\AstrologyController;
use App\Entity\User;
use App\Repository\NatalChartRepository;
use App\Repository\SynastryHistoryRepository;
use App\Service\AstrologyService;
use PHPUnit\Framework\TestCase;
use Psr\Log\NullLogger;
use Symfony\Component\DependencyInjection\Container;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\Security\Core\Authentication\Token\Storage\TokenStorage;
use Symfony\Component\Security\Core\Authentication\Token\UsernamePasswordToken;

/**
 * L'écran de compatibilité appelle /synastry-v2 : la limite gratuite
 * (1 analyse) doit s'y appliquer, comme sur l'ancien /synastry.
 */
class SynastryV2LimitTest extends TestCase
{
    private function call(bool $premium, int $existingAnalyses, bool $expectCalculation): array
    {
        $user = $this->createMock(User::class);
        $user->method('isPremium')->willReturn($premium);
        $user->method('hasBirthProfile')->willReturn(true);
        $user->method('getRoles')->willReturn(['ROLE_USER']);
        $user->method('getUserIdentifier')->willReturn('u@example.test');

        $history = $this->createMock(SynastryHistoryRepository::class);
        $history->method('countByUser')->willReturn($existingAnalyses);

        $astrology = $this->createMock(AstrologyService::class);
        $astrology->expects($expectCalculation ? $this->once() : $this->never())
            ->method('calculateSynastryV2WithExternal')
            ->willReturn(['success' => true, 'historyId' => 42]);

        $controller = new AstrologyController($astrology, $this->createMock(NatalChartRepository::class), $history, new NullLogger());

        $tokenStorage = new TokenStorage();
        $tokenStorage->setToken(new UsernamePasswordToken($user, 'api', ['ROLE_USER']));
        $container = new Container();
        $container->set('security.token_storage', $tokenStorage);
        $controller->setContainer($container);

        $request = Request::create('/api/astrology/synastry-v2', 'POST', [], [], [], ['HTTP_ACCEPT_LANGUAGE' => 'en'], json_encode([
            'partnerName' => 'Alex',
            'birthDate' => '1990-05-12',
            'birthTime' => '08:30',
            'birthCity' => 'Paris',
            'latitude' => 48.85,
            'longitude' => 2.35,
        ]));

        $response = $controller->calculateSynastryV2($request);

        return [$response->getStatusCode(), json_decode($response->getContent(), true)];
    }

    public function testFirstFreeAnalysisIsAllowed(): void
    {
        [$status, $body] = $this->call(false, 0, true);

        $this->assertSame(200, $status);
        $this->assertSame(42, $body['historyId']);
    }

    public function testSecondFreeAnalysisIsRefusedWithTheCodeTheAppExpects(): void
    {
        [$status, $body] = $this->call(false, 1, false);

        $this->assertSame(403, $status);
        $this->assertSame('free_limit_reached', $body['error']);
    }

    public function testPremiumIsNotLimited(): void
    {
        [$status] = $this->call(true, 7, true);

        $this->assertSame(200, $status);
    }
}

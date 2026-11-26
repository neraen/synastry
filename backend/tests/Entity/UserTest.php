<?php

namespace App\Tests\Entity;

use App\Entity\BirthProfile;
use App\Entity\User;
use PHPUnit\Framework\TestCase;

class UserTest extends TestCase
{
    public function testPremiumSurvivesDatabaseRoundTripWithUtcExpiry(): void
    {
        $previousTimezone = date_default_timezone_get();
        date_default_timezone_set('Europe/Paris');
        try {
            $type = \Doctrine\DBAL\Types\Type::getType('datetime');
            $platform = new \Doctrine\DBAL\Platforms\MySQLPlatform();
            foreach (['+5 minutes', '-5 minutes'] as $relativeExpiry) {
                $expiry = new \DateTimeImmutable($relativeExpiry, new \DateTimeZone('UTC'));
                $user = new User();
                $user->setIsPremium(true)->setPremiumUntil($expiry);
                $expectedPremium = $user->isPremium();
                $stored = $type->convertToDatabaseValue($user->getPremiumUntil(), $platform);
                $reloaded = $type->convertToPHPValue($stored, $platform);
                $this->assertSame($expiry->getTimestamp(), $reloaded->getTimestamp());
                $user->setPremiumUntil($reloaded);
                $this->assertSame($expectedPremium, $user->isPremium());
                $this->assertSame('UTC', $expiry->getTimezone()->getName());
            }
        } finally {
            date_default_timezone_set($previousTimezone);
        }
    }

    public function testGetRolesAlwaysIncludesUserRole()
    {
        $user = new User();
        $this->assertEquals(['ROLE_USER'], $user->getRoles());

        $user->setRoles(['ROLE_ADMIN']);
        // ROLE_USER is always appended in getRoles()
        $this->assertContains('ROLE_USER', $user->getRoles());
        $this->assertContains('ROLE_ADMIN', $user->getRoles());
    }

    public function testIsPremiumWithoutDate()
    {
        $user = new User();
        $this->assertFalse($user->isPremium());

        $user->setIsPremium(true);
        $this->assertTrue($user->isPremium());
    }

    public function testIsPremiumWithExpirationDate()
    {
        $user = new User();
        $user->setIsPremium(true);

        // Future date
        $user->setPremiumUntil(new \DateTime('+1 month'));
        $this->assertTrue($user->isPremium());

        // Past date
        $user->setPremiumUntil(new \DateTime('-1 day'));
        $this->assertFalse($user->isPremium());
    }

    public function testSetBirthProfileUpdatesBothSidesOfRelation()
    {
        $user = new User();
        $profile = new BirthProfile();

        $user->setBirthProfile($profile);

        $this->assertSame($profile, $user->getBirthProfile());
        $this->assertTrue($user->hasBirthProfile());
        $this->assertSame($user, $profile->getUser());

        // Test unset
        $user->setBirthProfile(null);
        $this->assertNull($user->getBirthProfile());
        $this->assertFalse($user->hasBirthProfile());
        $this->assertNull($profile->getUser());
    }
}

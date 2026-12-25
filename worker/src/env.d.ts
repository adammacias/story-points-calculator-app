declare namespace Cloudflare {
  interface GlobalProps {
    mainModule: typeof import('./index');
    durableNamespaces: 'VotingRoom';
  }

  interface Env {
    ALLOWED_ORIGINS: string[];
    ROOMS: DurableObjectNamespace<import('./voting-room').VotingRoom>;
    CREATE_LIMITER: RateLimit;
    CONNECT_LIMITER: RateLimit;
  }
}

import { useState, useEffect } from 'react';

const ETH_GREEN = '#00ff9f';
const ETH_DIM = '#00cc7a';

async function fetchEthBalance(address: string) {
  if (!/^0x[a-fA-F0-9]{40}$/.test(address)) {
    throw new Error('Invalid Ethereum address format.');
  }

  try {
    // Using Cloudflare's free public Ethereum RPC
    const balanceRes = await fetch('https://ethereum.publicnode.com', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        jsonrpc: '2.0',
        method: 'eth_getBalance',
        params: [address, 'latest'],
        id: 1,
      }),
    });

    if (!balanceRes.ok) throw new Error('Failed to reach Ethereum network.');

    const balanceData = await balanceRes.json();
    if (balanceData.error) throw new Error(balanceData.error.message);

    const balanceWei = BigInt(balanceData.result);
    const eth = (Number(balanceWei) / 1e18).toFixed(6);

    // Live ETH price from CryptoCompare
    const priceRes = await fetch(
      'https://min-api.cryptocompare.com/data/price?fsym=ETH&tsyms=USD'
    );
    if (!priceRes.ok) throw new Error('Failed to fetch ETH price.');

    const priceData = await priceRes.json();
    const ethPrice = priceData.USD;
    const usd = (parseFloat(eth) * ethPrice).toFixed(2);

    return { eth, usd };
  } catch (err: any) {
    throw new Error(err.message || 'Something went wrong. Please try again.');
  }
}

function GridBackground() {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden">
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: `
            linear-gradient(rgba(0,255,159,0.04) 1px, transparent 1px),
            linear-gradient(90deg, rgba(0,255,159,0.04) 1px, transparent 1px)
          `,
          backgroundSize: '40px 40px',
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(ellipse 80% 60% at 50% 0%, rgba(0,255,159,0.07) 0%, transparent 70%)',
        }}
      />
    </div>
  );
}

function ScanLine({ active }: { active: boolean }) {
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        overflow: 'hidden',
        borderRadius: 'inherit',
        pointerEvents: 'none',
        opacity: active ? 1 : 0,
        transition: 'opacity 0.3s',
      }}
    >
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          height: '2px',
          background: `linear-gradient(90deg, transparent, ${ETH_GREEN}, transparent)`,
          animation: active ? 'scanDown 1.4s linear' : 'none',
          top: 0,
        }}
      />
      <style>{`
        @keyframes scanDown {
          0% { top: 0%; opacity: 1; }
          100% { top: 100%; opacity: 0.2; }
        }
        @keyframes pulseGlow {
          0%, 100% { box-shadow: 0 0 8px rgba(0,255,159,0.3), 0 0 30px rgba(0,255,159,0.1); }
          50% { box-shadow: 0 0 16px rgba(0,255,159,0.6), 0 0 50px rgba(0,255,159,0.2); }
        }
        @keyframes fadeUp {
          0% { opacity: 0; transform: translateY(16px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        @keyframes blink {
          0%, 100% { opacity: 1; }
          50% { opacity: 0; }
        }
        @keyframes spin360 {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}

function EthLogo({ spinning }: { spinning: boolean }) {
  return (
    <svg
      width="28"
      height="28"
      viewBox="0 0 32 32"
      fill="none"
      style={{
        animation: spinning ? 'spin360 1.4s linear infinite' : 'none',
        flexShrink: 0,
      }}
    >
      <polygon points="16,3 28,16 16,21" fill={ETH_GREEN} opacity="0.9" />
      <polygon points="16,3 4,16 16,21" fill={ETH_GREEN} opacity="0.5" />
      <polygon points="16,24 28,16 16,21" fill={ETH_GREEN} opacity="0.7" />
      <polygon points="16,24 4,16 16,21" fill={ETH_GREEN} opacity="0.4" />
    </svg>
  );
}

function BalanceCard({
  result,
  address,
}: {
  result: { eth: string; usd: string };
  address: string;
}) {
  const short = address ? `${address.slice(0, 6)}…${address.slice(-4)}` : '';

  return (
    <div
      style={{
        animation: 'fadeUp 0.5s ease forwards',
        background: 'rgba(0,255,159,0.04)',
        border: `1px solid rgba(0,255,159,0.25)`,
        borderRadius: '12px',
        padding: '28px',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {[
        {
          top: 0,
          left: 0,
          borderTop: `2px solid ${ETH_GREEN}`,
          borderLeft: `2px solid ${ETH_GREEN}`,
          borderRadius: '12px 0 0 0',
        },
        {
          top: 0,
          right: 0,
          borderTop: `2px solid ${ETH_GREEN}`,
          borderRight: `2px solid ${ETH_GREEN}`,
          borderRadius: '0 12px 0 0',
        },
        {
          bottom: 0,
          left: 0,
          borderBottom: `2px solid ${ETH_GREEN}`,
          borderLeft: `2px solid ${ETH_GREEN}`,
          borderRadius: '0 0 0 12px',
        },
        {
          bottom: 0,
          right: 0,
          borderBottom: `2px solid ${ETH_GREEN}`,
          borderRight: `2px solid ${ETH_GREEN}`,
          borderRadius: '0 0 12px 0',
        },
      ].map((s, i) => (
        <div
          key={i}
          style={{ position: 'absolute', width: 16, height: 16, ...s }}
        />
      ))}

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          marginBottom: '20px',
        }}
      >
        <EthLogo spinning={false} />
        <div>
          <div
            style={{
              color: 'rgba(0,255,159,0.5)',
              fontSize: '10px',
              letterSpacing: '0.2em',
              fontFamily: "'Courier New', monospace",
            }}
          >
            WALLET ADDRESS
          </div>
          <div
            style={{
              color: '#a0ffd6',
              fontSize: '13px',
              fontFamily: "'Courier New', monospace",
              marginTop: '2px',
            }}
          >
            {short}
          </div>
        </div>
      </div>

      <div
        style={{
          borderTop: '1px solid rgba(0,255,159,0.12)',
          paddingTop: '20px',
        }}
      >
        <div
          style={{
            color: 'rgba(0,255,159,0.5)',
            fontSize: '10px',
            letterSpacing: '0.2em',
            fontFamily: "'Courier New', monospace",
            marginBottom: '8px',
          }}
        >
          BALANCE
        </div>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: '10px' }}>
          <span
            style={{
              fontSize: '42px',
              fontWeight: '700',
              color: ETH_GREEN,
              fontFamily: "'Courier New', monospace",
              textShadow: `0 0 20px rgba(0,255,159,0.5)`,
              letterSpacing: '-1px',
            }}
          >
            {result.eth}
          </span>
          <span
            style={{
              color: 'rgba(0,255,159,0.6)',
              fontSize: '18px',
              fontFamily: "'Courier New', monospace",
            }}
          >
            ETH
          </span>
        </div>
        <div
          style={{
            color: 'rgba(0,255,159,0.4)',
            fontSize: '14px',
            fontFamily: "'Courier New', monospace",
            marginTop: '6px',
          }}
        >
          ≈ ${Number(result.usd).toLocaleString()} USD
        </div>
      </div>

      <div
        style={{
          marginTop: '20px',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          paddingTop: '16px',
          borderTop: '1px solid rgba(0,255,159,0.1)',
        }}
      >
        <div
          style={{
            width: 7,
            height: 7,
            borderRadius: '50%',
            background: ETH_GREEN,
            boxShadow: `0 0 8px ${ETH_GREEN}`,
            animation: 'pulseGlow 2s ease-in-out infinite',
          }}
        />
        <span
          style={{
            color: 'rgba(0,255,159,0.45)',
            fontSize: '11px',
            fontFamily: "'Courier New', monospace",
            letterSpacing: '0.1em',
          }}
        >
          MAINNET · LIVE DATA
        </span>
      </div>
    </div>
  );
}

export default function App() {
  const [address, setAddress] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ eth: string; usd: string } | null>(
    null
  );
  const [error, setError] = useState<string | null>(null);
  const [focused, setFocused] = useState(false);
  const [typed, setTyped] = useState('');

  const TAGLINE = 'QUERY_THE_CHAIN://';
  useEffect(() => {
    let i = 0;
    const iv = setInterval(() => {
      if (i <= TAGLINE.length) {
        setTyped(TAGLINE.slice(0, i));
        i++;
      } else {
        clearInterval(iv);
      }
    }, 55);
    return () => clearInterval(iv);
  }, []);

  const handleCheck = async () => {
    if (!address.trim()) return;
    setLoading(true);
    setResult(null);
    setError(null);
    try {
      const data = await fetchEthBalance(address.trim());
      setResult(data);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleCheck();
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        background: '#070d0a',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px',
        fontFamily: "'Courier New', monospace",
        position: 'relative',
      }}
    >
      <GridBackground />

      <div
        style={{
          width: '100%',
          maxWidth: '460px',
          position: 'relative',
          zIndex: 1,
        }}
      >
        <div style={{ marginBottom: '36px', textAlign: 'center' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '12px',
              marginBottom: '10px',
            }}
          >
            <EthLogo spinning={loading} />
            <h1
              style={{
                fontSize: '22px',
                fontWeight: '800',
                color: ETH_GREEN,
                letterSpacing: '0.15em',
                textShadow: `0 0 24px rgba(0,255,159,0.4)`,
                margin: 0,
              }}
            >
              ETH WALLET
            </h1>
          </div>
          <div
            style={{
              color: 'rgba(0,255,159,0.4)',
              fontSize: '12px',
              letterSpacing: '0.25em',
              height: '18px',
            }}
          >
            {typed}
            <span
              style={{ animation: 'blink 1s step-end infinite', opacity: 1 }}
            >
              ▌
            </span>
          </div>
        </div>

        <div
          style={{
            background: 'rgba(0,10,6,0.85)',
            border: `1px solid ${
              focused ? 'rgba(0,255,159,0.5)' : 'rgba(0,255,159,0.18)'
            }`,
            borderRadius: '14px',
            padding: '24px',
            backdropFilter: 'blur(12px)',
            boxShadow: focused
              ? '0 0 0 1px rgba(0,255,159,0.2), 0 0 40px rgba(0,255,159,0.08)'
              : '0 4px 40px rgba(0,0,0,0.6)',
            transition: 'border-color 0.25s, box-shadow 0.25s',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          <ScanLine active={loading} />

          <label
            style={{
              display: 'block',
              color: 'rgba(0,255,159,0.5)',
              fontSize: '10px',
              letterSpacing: '0.2em',
              marginBottom: '10px',
            }}
          >
            ETHEREUM ADDRESS
          </label>

          <div style={{ display: 'flex', gap: '10px' }}>
            <input
              type="text"
              value={address}
              onChange={(e) => {
                setAddress(e.target.value);
                setError(null);
                setResult(null);
              }}
              onKeyDown={handleKeyDown}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              placeholder="0x..."
              spellCheck={false}
              style={{
                flex: 1,
                background: 'rgba(0,255,159,0.04)',
                border: '1px solid rgba(0,255,159,0.2)',
                borderRadius: '8px',
                color: '#a0ffd6',
                fontSize: '14px',
                padding: '11px 14px',
                outline: 'none',
                fontFamily: "'Courier New', monospace",
                letterSpacing: '0.04em',
                caretColor: ETH_GREEN,
                transition: 'border-color 0.2s',
              }}
            />

            <button
              onClick={handleCheck}
              disabled={loading || !address.trim()}
              style={{
                background: loading
                  ? 'transparent'
                  : `linear-gradient(135deg, ${ETH_GREEN}, ${ETH_DIM})`,
                border: `1px solid ${ETH_GREEN}`,
                borderRadius: '8px',
                color: loading ? ETH_GREEN : '#060d09',
                fontSize: '12px',
                fontWeight: '700',
                fontFamily: "'Courier New', monospace",
                letterSpacing: '0.12em',
                padding: '11px 20px',
                cursor: loading || !address.trim() ? 'not-allowed' : 'pointer',
                opacity: !address.trim() ? 0.4 : 1,
                transition: 'all 0.2s',
                boxShadow: loading ? 'none' : `0 0 20px rgba(0,255,159,0.2)`,
                whiteSpace: 'nowrap',
                position: 'relative',
                overflow: 'hidden',
              }}
            >
              {loading ? (
                <span
                  style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
                >
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke={ETH_GREEN}
                    strokeWidth="2.5"
                    style={{ animation: 'spin360 0.8s linear infinite' }}
                  >
                    <circle cx="12" cy="12" r="10" strokeOpacity="0.25" />
                    <path d="M12 2 a10 10 0 0 1 10 10" />
                  </svg>
                  SCAN
                </span>
              ) : (
                'CHECK'
              )}
            </button>
          </div>

          {error && (
            <div
              style={{
                marginTop: '12px',
                padding: '10px 14px',
                background: 'rgba(255,50,50,0.06)',
                border: '1px solid rgba(255,50,50,0.3)',
                borderRadius: '8px',
                color: '#ff6b6b',
                fontSize: '12px',
                letterSpacing: '0.05em',
                animation: 'fadeUp 0.3s ease',
              }}
            >
              ⚠ {error}
            </div>
          )}
        </div>

        {result && (
          <div style={{ marginTop: '16px' }}>
            <BalanceCard result={result} address={address.trim()} />
          </div>
        )}

        <div
          style={{
            textAlign: 'center',
            marginTop: '28px',
            color: 'rgba(0,255,159,0.2)',
            fontSize: '10px',
            letterSpacing: '0.15em',
          }}
        >
          ETHEREUM MAINNET · READ-ONLY · LIVE
        </div>
      </div>
    </div>
  );
}

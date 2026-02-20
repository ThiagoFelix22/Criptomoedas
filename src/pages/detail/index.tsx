import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import type { CoinProps } from '../home'
import styles from './detail.module.css'
 
export function Detail() {
  const { cripto } = useParams()
  const navigate = useNavigate();
  const [detail, setDetail] = useState<CoinProps>()
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function getCoin() {
      try {
        fetch(
          `https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&ids=${cripto}`  
        )
          .then((response) => response.json())
          .then((data: CoinProps[]) => {
            if (data.length === 0) {
              console.log("Moeda não encontrada!");
              navigate("/");
              return;
            }

            const price = Intl.NumberFormat("en-US", {
              style: "currency",
              currency: "USD",
            });

            const priceCompact = Intl.NumberFormat("en-US", {
              style: "currency",
              currency: "USD",
              notation: "compact",
            });

            const coinData = data[0];

            const resultdata = {
              ...coinData,
              formattedPrice: price.format(Number(coinData.current_price)),
              formattedMarket: priceCompact.format(Number(coinData.market_cap)),
              formattedVolume: priceCompact.format(Number(coinData.total_volume)),
            }
            
            console.log("MOEDA FORMATADA:", resultdata);
            setDetail(resultdata);
            setLoading(false);
          })
          .catch((err) => {
            console.log("ERRO:", err);
            navigate("/");
          });

      } catch (err) {
        console.log("ERRO:", err);
        navigate("/");
      }
    }

    getCoin();
  }, [cripto])

  if (loading) {
    return (
      <div className={styles.center}>
        <h1>Carregando detalhes...</h1>
      </div>
    )
  }

  return (
    <div className={styles.container}>
      <h1 className={styles.center}>{detail?.name}</h1>
      <h1 className={styles.center}>{detail?.symbol.toUpperCase()}</h1>

      <section className={styles.content}>
        <img 
          src={detail?.image} 
          alt={`Logo ${detail?.name}`}  
          className={styles.img}
        />

        <h1>{detail?.name} | {detail?.symbol.toUpperCase()}</h1>
        
        <p>
          <strong>Preço:</strong> {detail?.formattedPrice}
        </p>
        
        <p>
          <strong>Market Cap:</strong> {detail?.formattedMarket}
        </p>
        
        <p>
          <strong>Volume 24h:</strong> {detail?.formattedVolume}
        </p>
        
        <p>
          <strong>Mudança 24h: </strong> 
          <span className={Number(detail?.price_change_percentage_24h) > 0 ? styles.profit : styles.loss}>
            {detail?.price_change_percentage_24h?.toFixed(2)}%
          </span>
        </p>
      </section>
    </div>
  )
}
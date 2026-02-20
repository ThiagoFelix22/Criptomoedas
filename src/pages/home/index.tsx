import { BsSearch } from "react-icons/bs";
import { useState, useEffect } from "react";
import styles from "./home.module.css";
import { Link, useNavigate } from "react-router-dom";

export interface CoinProps {
  id: string;
  name: string;
  symbol: string;
  current_price: number;
  market_cap: number;
  total_volume: number;
  price_change_percentage_24h: number | null; // <-- ADICIONE | null AQUI
  image: string;
  formattedPrice?: string;
  formattedMarket?: string;
  formattedVolume?: string;
}

export function Home() {
  const [input, setInput] = useState("");
  const [coins, setCoins] = useState<CoinProps[]>([]);
  const navigate = useNavigate();
  const [offapi, setOffapi] = useState(1);

  useEffect(() => {
    getData();
  }, [offapi]);

  async function getData() {
    fetch(
      `https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=100&page=${offapi}&sparkline=false`,
    )
      .then((response) => response.json())
      .then((data: CoinProps[]) => {
        const price = Intl.NumberFormat("en-US", {
          style: "currency",
          currency: "USD",
        });

        const priceCompact = Intl.NumberFormat("en-US", {
          style: "currency",
          currency: "USD",
          notation: "compact",
        });

        const formattedResult = data.map((item) => {
          const formatted = {
            ...item,
            formattedPrice: price.format(Number(item.current_price)),
            formattedMarket: priceCompact.format(Number(item.market_cap)),
            formattedVolume: priceCompact.format(Number(item.total_volume)),
          };
          return formatted;
        });
        const listcoins = [...coins, ...formattedResult];
        setCoins(listcoins);
      });
  }

  function handleOnclick() {
    if (offapi === 0) {
      setOffapi(10);
      return;
    }

    setOffapi(offapi + 1);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    console.log(input);

    if (input === "") {
      return;
    }
    navigate(`/detail/${input}`);
  }

  return (
    <main className={styles.container}>
      <form className={styles.form} onSubmit={handleSubmit}>
        <input
          onChange={(e) => setInput(e.target.value)}
          value={input}
          type="text"
          placeholder="Digite o nome da criptomoeda"
        />
        <button type="submit">
          <BsSearch size={30} color="#fff" />
        </button>
      </form>

      <table>
        <thead>
          <tr>
            <th scope="col">Moeda</th>
            <th scope="col">Valor Mercado</th>
            <th scope="col">Preço</th>
            <th scope="col">Volume</th>
            <th scope="col">Mudança 24h</th>
          </tr>
        </thead>

        <tbody id="tbody">
          {coins.length > 0 &&
            coins.map((item) => (
              <tr className={styles.tr} key={item.id}>
                <td className={styles.tdlabel} data-label="Moeda">
                  <Link to={`/detail/${item.id}`}>
                    <img
                      src={item.image}
                      alt={`Logo ${item.name}`}
                      className={styles.logo}
                    />
                    <span>{item.name}</span> | {item.symbol.toUpperCase()}
                  </Link>
                </td>
                <td className={styles.tdlabel} data-label="Valor Mercado">
                  {item.formattedMarket}
                </td>
                <td className={styles.tdlabel} data-label="Preço">
                  {item.formattedPrice}
                </td>
                <td className={styles.tdlabel} data-label="Volume">
                  {item.formattedVolume}
                </td>
                <td
                  className={
                    item.price_change_percentage_24h &&
                    item.price_change_percentage_24h > 0
                      ? styles.tdProfit
                      : styles.tdLoss
                  }
                  data-label="Mudança 24h"
                >
                  <span>
                    {item.price_change_percentage_24h
                      ? item.price_change_percentage_24h.toFixed(2)
                      : "0.00"}
                    %
                  </span>
                </td>
              </tr>
            ))}
        </tbody>
      </table>
      <button onClick={handleOnclick} className={styles.button}>
        Ver mais
      </button>
    </main>
  );
}

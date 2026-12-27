"use client";

import {
  CandlestickSeries,
  createChart,
  HistogramSeries,
  type IChartApi,
  type ISeriesApi,
  type UTCTimestamp,
} from "lightweight-charts";
import { cn } from "cn";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useRef } from "react";
import { useMarkets } from "./markets-provider";
import { AMOUNT_SCALE } from "@/lib/market/markets";
import { CANDLE_SECONDS } from "@/lib/market/simulation";
import { useMarketFormat } from "./use-market-format";

type Chart = {
  api: IChartApi;
  candles: ISeriesApi<"Candlestick">;
  volume: ISeriesApi<"Histogram">;
};

export function CandleChart({ className }: { className: string }) {
  const t = useTranslations("Market");
  const locale = useLocale();
  const { selected, state } = useMarkets();
  const format = useMarketFormat(selected);
  const container = useRef<HTMLDivElement>(null);
  const chart = useRef<Chart>(null);
  const { tickSize, priceDecimals } = selected;
  const { candles, slot } = state;

  // One chart per market, so each gets its own price scale.
  useEffect(() => {
    chart.current = buildChart(
      container.current!,
      tickSize,
      priceDecimals,
      locale,
    );
    return () => {
      chart.current?.api.remove();
      chart.current = null;
    };
  }, [tickSize, priceDecimals, locale]);

  useEffect(() => {
    if (!chart.current || slot === null) return;
    const { up, down } = tradeColours();
    const time = (index: number) =>
      ((slot - (candles.length - 1 - index)) * CANDLE_SECONDS) as UTCTimestamp;

    chart.current.candles.setData(
      candles.map(({ open, high, low, close }, index) => ({
        time: time(index),
        open: open * tickSize,
        high: high * tickSize,
        low: low * tickSize,
        close: close * tickSize,
      })),
    );
    chart.current.volume.setData(
      candles.map(({ open, close, volume }, index) => ({
        time: time(index),
        value: volume / AMOUNT_SCALE,
        color: `${close < open ? down : up}40`,
      })),
    );
  }, [candles, slot, tickSize]);

  return (
    <div
      ref={container}
      role="img"
      aria-label={t("chartLabel", {
        pair: `${selected.base}/${selected.quote}`,
        price: format.price(state.last),
      })}
      className={cn("min-w-0", className)}
    />
  );
}

function buildChart(
  container: HTMLElement,
  minMove: number,
  precision: number,
  locale: string,
): Chart {
  const { up, down, text, line } = tradeColours();
  const prices = new Intl.NumberFormat(locale, {
    minimumFractionDigits: precision,
    maximumFractionDigits: precision,
  });
  const api = createChart(container, {
    autoSize: true,
    localization: { locale },
    layout: {
      background: { color: "transparent" },
      textColor: text,
      fontFamily: getComputedStyle(container).fontFamily,
    },
    grid: { vertLines: { color: line }, horzLines: { color: line } },
    rightPriceScale: {
      borderVisible: false,
      scaleMargins: { top: 0.08, bottom: 0.24 },
    },
    timeScale: { borderVisible: false, timeVisible: true, rightOffset: 3 },
    // The page should keep scrolling when the pointer is over the chart.
    handleScroll: { mouseWheel: false, vertTouchDrag: false },
    handleScale: { mouseWheel: false },
  });
  const candles = api.addSeries(CandlestickSeries, {
    upColor: up,
    downColor: down,
    wickUpColor: up,
    wickDownColor: down,
    borderVisible: false,
    priceFormat: {
      type: "custom",
      minMove,
      formatter: (price: number) => prices.format(price),
    },
  });
  const volume = api.addSeries(HistogramSeries, {
    priceScaleId: "",
    priceFormat: { type: "volume" },
    lastValueVisible: false,
    priceLineVisible: false,
  });
  volume.priceScale().applyOptions({ scaleMargins: { top: 0.84, bottom: 0 } });
  return { api, candles, volume };
}

/** Canvas can't read CSS variables, so look their values up. */
function tradeColours() {
  const styles = getComputedStyle(document.documentElement);
  const read = (name: string) => styles.getPropertyValue(name).trim();
  return {
    up: read("--up"),
    down: read("--down"),
    text: read("--muted-foreground"),
    line: `${read("--border")}80`,
  };
}

import React, { useState, useMemo, useEffect, useCallback } from "react";
import { checkToxicity } from "text-guard";
import { SlMagnifier, SlSpeedometer, SlSettings } from "react-icons/sl";

import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardDescription,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const initialCustomWords = "president, companyname, hamza";
const initialBannedUrls = "google.com, example.net";
const initialThreshold = 0.8;
const initialWeights = {
  BAD_WORD: 0.1,
  OFFENSIVE_WORD: 0.3,
  CUSTOM_WORD: 0.4,
  SPAM_PATTERN: 0.6,
  REPEATED_CHAR: 0.2,
};
const initialUseDefaultBadWords = true;
const initialUseDefaultOffensiveWords = true;
const initialAllowAllUrls = false;

function ToxicityChecker() {
  const [inputText, setInputText] = useState("");
  const [result, setResult] = useState(null);
  const [thresholdState, setThresholdState] = useState([initialThreshold]);
  const [weights, setWeights] = useState(initialWeights);
  const [customWordsText, setCustomWordsText] = useState(initialCustomWords);
  const [bannedUrlsText, setBannedUrlsText] = useState(initialBannedUrls);
  const [allowAllUrls, setAllowAllUrls] = useState(initialAllowAllUrls);
  const [useDefaultBadWords, setUseDefaultBadWords] = useState(
    initialUseDefaultBadWords
  );
  const [useDefaultOffensiveWords, setUseDefaultOffensiveWords] = useState(
    initialUseDefaultOffensiveWords
  );

  const customWordsArray = useMemo(
    () =>
      customWordsText
        .split(",")
        .map((w) => w.trim())
        .filter((w) => w.length > 0),
    [customWordsText]
  );
  const bannedUrlsArray = useMemo(
    () =>
      bannedUrlsText
        .split(",")
        .map((u) => u.trim())
        .filter((u) => u.length > 0),
    [bannedUrlsText]
  );

  const runToxicityCheck = useCallback(
    (text, currentWeights) => {
      if (text.trim().length > 0) {
        const config = {
          ...currentWeights,
          TOXICITY_THRESHOLD: thresholdState[0],
          customWords: customWordsArray,
          allowAllUrls: allowAllUrls,
          bannedUrls: bannedUrlsArray,
          useDefaultBadWords: useDefaultBadWords,
          useDefaultOffensiveWords: useDefaultOffensiveWords,
        };
        const toxicityResult = checkToxicity(text, config);
        setResult(toxicityResult);
      } else {
        setResult(null);
      }
    },
    [
      thresholdState,
      customWordsArray,
      bannedUrlsArray,
      allowAllUrls,
      useDefaultBadWords,
      useDefaultOffensiveWords,
    ]
  );

  const handleTextChange = (event) => {
    const text = event.target.value;
    setInputText(text);
    runToxicityCheck(text, weights);
  };

  const handleWeightChange = (key, value) => {
    const parsedValue = parseFloat(value);
    if (parsedValue >= 0 && parsedValue <= 1) {
      const newWeights = { ...weights, [key]: parsedValue };
      setWeights(newWeights);
      runToxicityCheck(inputText, newWeights);
    }
  };

  useEffect(() => {
    runToxicityCheck(inputText, weights);
  }, [
    thresholdState,
    customWordsText,
    bannedUrlsText,
    allowAllUrls,
    useDefaultBadWords,
    useDefaultOffensiveWords,
    runToxicityCheck,
  ]);

  const ToggleRow = ({ label, checked, onChange }) => (
    <div className="flex items-center justify-between space-x-2 p-2 border border-border rounded-md">
      <Label htmlFor={label} className="text-sm">
        {label}
      </Label>
      <Switch id={label} checked={checked} onCheckedChange={onChange} />
    </div>
  );

  return (
    <div className="dark min-h-screen w-full p-8 bg-background text-foreground flex flex-col items-center">
      <Card className="w-full max-w-6xl mb-8 border-primary/50 shadow-lg">
        <CardHeader className="text-center">
          <CardTitle className="text-4xl font-extrabold text-primary">
             Text Guard -
            Live Moderation
          </CardTitle>
          <CardDescription className="text-base text-muted-foreground">
            Check text toxicity in real-time and set your own rules.
          </CardDescription>
        </CardHeader>
      </Card>

      <div className="w-full max-w-6xl grow overflow-y-auto space-y-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
          <Card className="h-full">
            <CardHeader>
              <CardTitle className="flex items-center text-xl">
                <SlSpeedometer className="mr-2 text-primary" /> Scoring &
                Weights
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="mb-6">
                <Label className="block mb-3 text-sm font-medium">
                  Toxicity Threshold (
                  <span className="text-primary font-bold text-lg">
                    {thresholdState[0].toFixed(2)}
                  </span>
                  )
                </Label>
                <Slider
                  min={0.1}
                  max={1.0}
                  step={0.01}
                  value={thresholdState}
                  onValueChange={setThresholdState}
                  className="w-full mt-2"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Text will be marked "Toxic" if the score exceeds this value.
                </p>
              </div>

              <div className="space-y-3 p-3 bg-muted/30 rounded-lg border">
                <p className="text-sm font-semibold text-foreground">
                  Rule Weights (0.0 to 1.0)
                </p>
                {Object.entries(weights).map(([key, value]) => (
                  <div
                    key={key}
                    className="flex justify-between items-center text-sm"
                  >
                    <Label className="text-muted-foreground font-mono">
                      {key.replace("_", " ")}:
                    </Label>
                    <Input
                      type="number"
                      min="0.0"
                      max="1.0"
                      step="0.01"
                      value={value}
                      onChange={(e) => handleWeightChange(key, e.target.value)}
                      className="w-24 h-8 text-right [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="h-full">
            <CardHeader>
              <CardTitle className="flex items-center text-xl">
                <SlSettings className="mr-2 text-primary" /> System & URL Rules
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4 mb-6">
                <ToggleRow
                  label="Use Default Bad Words"
                  checked={useDefaultBadWords}
                  onChange={setUseDefaultBadWords}
                />
                <ToggleRow
                  label="Use Default Offensive Words"
                  checked={useDefaultOffensiveWords}
                  onChange={setUseDefaultOffensiveWords}
                />
                <ToggleRow
                  label="Allow ALL URLs (Skip Spam Check)"
                  checked={allowAllUrls}
                  onChange={setAllowAllUrls}
                />
              </div>

              <Label
                htmlFor="bannedUrls"
                className="block text-md mt-6 mb-2 font-semibold"
              >
                🚫 Banned URLs (Comma Separated)
              </Label>
              <Textarea
                id="bannedUrls"
                placeholder="e.g., evil.com, phishing.net"
                value={bannedUrlsText}
                onChange={(e) => setBannedUrlsText(e.target.value)}
                rows={4}
              />
            </CardContent>
          </Card>

          <Card className="h-full">
            <CardHeader>
              <CardTitle className="flex items-center text-xl">
                <SlMagnifier className="mr-2 text-primary" /> Custom Banned
                Words
              </CardTitle>
              <CardDescription className="text-sm text-muted-foreground">
                These words will be checked with the{" "}
                <span className="font-bold">CUSTOM WORD</span> weight. (Separate
                with commas)
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Textarea
                placeholder="e.g., topsecret, ceo_name, competition_word"
                value={customWordsText}
                onChange={(e) => setCustomWordsText(e.target.value)}
                className="min-h-[200px]"
                rows={7}
              />
            </CardContent>
          </Card>
        </div>

        <h3 className="text-2xl font-extrabold border-b pb-3 mb-4">
          💬 Test Your Text
        </h3>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          <div>
            <Textarea
              rows={10}
              value={inputText}
              onChange={handleTextChange}
              placeholder="Type any text here and see its toxicity score..."
              className="text-xl p-5 border-2 border-primary/50 focus-visible:ring-primary min-h-[250px] w-full"
            />
          </div>

          {result ? (
            <Card
              className={`p-4 transition-all w-full ${
                result.toxic
                  ? "border-red-500 shadow-lg shadow-red-500/30"
                  : "border-green-500 shadow-lg shadow-green-500/30"
              }`}
            >
              <CardHeader>
                <CardTitle
                  className={`text-2xl font-bold ${
                    result.toxic ? "text-red-500" : "text-green-500"
                  }`}
                >
                  {result.toxic
                    ? "🚨 MODERATION FAILED (Toxic)"
                    : "✅ MODERATION PASSED (Clean)"}
                </CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4 border-t pt-4">
                <div className="p-3 rounded-lg border bg-muted/30 flex flex-col justify-center">
                  <p className="text-lg text-muted-foreground">
                    Toxicity Score:
                  </p>
                  <span className="text-4xl font-extrabold text-foreground">
                    {result.score.toFixed(3)}
                  </span>
                  <p className="text-sm text-primary mt-1">
                    (Threshold: {thresholdState[0].toFixed(2)})
                  </p>
                </div>

                <div className="md:col-span-2 p-3 rounded-lg border bg-muted/30">
                  <p className="text-lg text-muted-foreground mb-2">
                    Matched Words/Patterns:
                  </p>
                  <div className="max-h-24 overflow-y-auto">
                    <span className="text-amber-500 break-all text-sm font-mono p-1 bg-secondary rounded-md inline-block whitespace-normal">
                      {result.words.length > 0
                        ? result.words.join(" | ")
                        : "None. No rule was matched."}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className="w-full p-4 flex items-center justify-center min-h-[250px] bg-muted/50 rounded-lg border border-dashed text-center">
              <p className="text-lg text-primary font-semibold">
                {inputText.trim().length > 0 ? (
                  <>
                    🔄 Scanning Text...
                    <br />
                    <span className="text-sm text-muted-foreground font-normal">
                      Checking rules in real-time.
                    </span>
                  </>
                ) : (
                  <>
                    ✍️ Awaiting Input
                    <br />
                    <span className="text-sm text-muted-foreground font-normal">
                      Type text or adjust settings to begin analysis.
                    </span>
                  </>
                )}
              </p>
            </div>
          )}
        </div>
        <p className="text-center text-muted-foreground mt-8 text-lg">
          Type some text or adjust the settings.
        </p>
      </div>
    </div>
  );
}

export default ToxicityChecker;

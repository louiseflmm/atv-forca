// App.tsx
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Dimensions,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';

const { width } = Dimensions.get('window');

const palavras: string[] = [
  'CASA','COMPUTADOR', 'TELEFONE', 'LIVRO', 'CACHORRO', 'GATO',
  'CARRO', 'BICICLETA', 'ESCOLA', 'AMIGO', 'FAMÍLIA', 'COMIDA', 'ÁGUA',
  'SOL', 'LUA', 'ESTRELA', 'CÉU', 'MAR', 'PRAIA', 'MONTANHA', 'RIO',
  'FLOR', 'ARVORE', 'FRUTA', 'MAÇÃ', 'BANANA', 'LARANJA', 'UVA',
  'VIDRO', 'JANELA', 'PORTA', 'MESA', 'CADEIRA', 'SOFÁ', 'TV', 'RADIO'
];

const alfabeto: string[] = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

// Interface para props do HangmanDrawing
interface HangmanDrawingProps {
  errors: number;
}

const HangmanDrawing: React.FC<HangmanDrawingProps> = ({ errors }) => {
  const parts: (React.ReactElement | false)[] = [
    <View key="post" style={styles.post} />,
    <View key="beam" style={styles.beam} />,
    <View key="rope" style={styles.rope} />,
    errors >= 1 && <View key="head" style={styles.head} />,
    errors >= 2 && <View key="body" style={styles.body} />,
    errors >= 3 && <View key="left-arm" style={styles.leftArm} />,
    errors >= 4 && <View key="right-arm" style={styles.rightArm} />,
    errors >= 5 && <View key="left-leg" style={styles.leftLeg} />,
    errors >= 6 && <View key="right-leg" style={styles.rightLeg} />,
  ];

  return (
    <View style={styles.hangmanContainer}>
      {parts.filter(Boolean).map((part, index) => (
        <React.Fragment key={index}>{part}</React.Fragment>
      ))}
    </View>
  );
};

const App: React.FC = () => {
  const [palavra, setPalavra] = useState<string>('');
  const [letrasDescobertas, setLetrasDescobertas] = useState<string[]>([]);
  const [letrasUsadas, setLetrasUsadas] = useState<string[]>([]);
  const [erros, setErros] = useState<number>(0);
  const [jogoAtivo, setJogoAtivo] = useState<boolean>(false);
  const [vitoria, setVitoria] = useState<boolean>(false);
  const [derrota, setDerrota] = useState<boolean>(false);
  const maxErros: number = 6;

  const iniciarJogo = (): void => {
    const palavraAleatoria: string = palavras[Math.floor(Math.random() * palavras.length)].toUpperCase();
    setPalavra(palavraAleatoria);
    setLetrasDescobertas([]);
    setLetrasUsadas([]);
    setErros(0);
    setJogoAtivo(true);
    setVitoria(false);
    setDerrota(false);
  };

  useEffect(() => {
    iniciarJogo();
  }, []);

  const tentarLetra = (letra: string): void => {
    if (letrasUsadas.includes(letra) || !jogoAtivo) return;

    const novasLetrasUsadas: string[] = [...letrasUsadas, letra];
    setLetrasUsadas(novasLetrasUsadas);

    if (palavra.includes(letra)) {
      const novasLetrasDescobertas: string[] = [...letrasDescobertas, letra];
      setLetrasDescobertas(novasLetrasDescobertas);

      const palavraCompleta: boolean = palavra.split('').every((char: string) => novasLetrasDescobertas.includes(char));
      if (palavraCompleta) {
        setVitoria(true);
        setJogoAtivo(false);
      }
    } else {
      setErros((prevErros: number) => {
        const novosErros = prevErros + 1;
        if (novosErros >= maxErros) {
          setDerrota(true);
          setJogoAtivo(false);
        }
        return novosErros;
      });
    }
  };

  const exibirPalavra = (): React.ReactElement[] => {
    return palavra.split('').map((letra: string, index: number) => {
      if (letrasDescobertas.includes(letra)) {
        return <Text key={index} style={styles.letraDescoberta}>{letra} </Text>;
      } else {
        return <Text key={index} style={styles.underline}>_ </Text>;
      }
    });
  };

  const letrasCorretas: string[] = letrasUsadas.filter((letra: string) => palavra.includes(letra));
  const letrasIncorretas: string[] = letrasUsadas.filter((letra: string) => !palavra.includes(letra));

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <StatusBar style="light" />
      <Text style={styles.titulo}>Jogo da Forca</Text>

      <HangmanDrawing errors={erros} />

      <View style={styles.palavraContainer}>
        <Text style={styles.palavraLabel}>Palavra:</Text>
        <View style={styles.palavraDisplay}>{exibirPalavra()}</View>
      </View>

      <View style={styles.tentativasContainer}>
        <Text style={styles.tentativasLabel}>Tentativas restantes: {maxErros - erros}</Text>
      </View>

      {vitoria && (
        <View style={styles.mensagemContainer}>
          <Text style={styles.mensagemVitoria}>Parabéns! Você venceu! 🎉</Text>
          <Text style={styles.palavraCompleta}>A palavra era: {palavra}</Text>
        </View>
      )}

      {derrota && (
        <View style={styles.mensagemContainer}>
          <Text style={styles.mensagemDerrota}>Você perdeu! 😔</Text>
          <Text style={styles.palavraCompleta}>A palavra era: {palavra}</Text>
        </View>
      )}

      <View style={styles.tecladoContainer}>
        <Text style={styles.tecladoLabel}>Escolha uma letra:</Text>
        <View style={styles.teclado}>
          {alfabeto.map((letra: string) => (
            <TouchableOpacity
              key={letra}
              style={[
                styles.botaoLetra,
                (letrasUsadas.includes(letra) || !jogoAtivo) && styles.botaoDesabilitado,
                palavra.includes(letra) && letrasUsadas.includes(letra) && styles.botaoCorreto,
                !palavra.includes(letra) && letrasUsadas.includes(letra) && styles.botaoErrado
              ]}
              onPress={() => tentarLetra(letra)}
              disabled={letrasUsadas.includes(letra) || !jogoAtivo}
            >
              <Text style={styles.textoBotao}>{letra}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.letrasUsadasContainer}>
        <Text style={styles.letrasLabel}>Letras usadas:</Text>
        <View style={styles.letrasCorretasContainer}>
          <Text style={styles.subLabel}>Corretas:</Text>
          <Text style={styles.letrasTexto}>{letrasCorretas.join(' ')}</Text>
        </View>
        <View style={styles.letrasIncorretasContainer}>
          <Text style={styles.subLabel}>Incorretas:</Text>
          <Text style={styles.letrasTexto}>{letrasIncorretas.join(' ')}</Text>
        </View>
      </View>

      <TouchableOpacity style={styles.botaoReiniciar} onPress={iniciarJogo}>
        <Text style={styles.textoReiniciar}>Reiniciar Jogo</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: '#1a1a2e',
    alignItems: 'center',
    padding: 20,
    paddingTop: 50,
  },
  titulo: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 20,
  },
  hangmanContainer: {
    width: 200,
    height: 250,
    alignItems: 'center',
    justifyContent: 'flex-end',
    marginBottom: 20,
  },
  post: {
    position: 'absolute',
    width: 10,
    height: 250,
    backgroundColor: '#fff',
    bottom: 0,
    left: 95,
  },
  beam: {
    position: 'absolute',
    width: 95,
    height: 10,
    backgroundColor: '#fff',
    top: 0,
    left: 100,
  },
  rope: {
    position: 'absolute',
    width: 2,
    height: 50,
    backgroundColor: '#fff',
    top: 10,
    left: 193,
  },
  head: {
    position: 'absolute',
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#fff',
    top: 60,
    left: 173,
  },
  body: {
    position: 'absolute',
    width: 2,
    height: 80,
    backgroundColor: '#fff',
    top: 100,
    left: 193,
  },
  leftArm: {
    position: 'absolute',
    width: 35,
    height: 2,
    backgroundColor: '#fff',
    top: 110,
    left: 158,
    transform: [{ rotate: '35deg' }],
  },
  rightArm: {
    position: 'absolute',
    width: 35,
    height: 2,
    backgroundColor: '#fff',
    top: 110,
    left: 193,
    transform: [{ rotate: '-35deg' }],
  },
  leftLeg: {
    position: 'absolute',
    width: 35,
    height: 2,
    backgroundColor: '#fff',
    top: 180,
    left: 158,
    transform: [{ rotate: '45deg' }],
  },
  rightLeg: {
    position: 'absolute',
    width: 35,
    height: 2,
    backgroundColor: '#fff',
    top: 180,
    left: 193,
    transform: [{ rotate: '-45deg' }],
  },
  palavraContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  palavraLabel: {
    fontSize: 18,
    color: '#fff',
    marginBottom: 10,
  },
  palavraDisplay: {
    flexDirection: 'row',
  },
  letraDescoberta: {
    fontSize: 24,
    color: '#fff',
    fontWeight: 'bold',
    marginHorizontal: 2,
  },
  underline: {
    fontSize: 24,
    color: '#fff',
    marginHorizontal: 2,
  },
  tentativasContainer: {
    marginBottom: 20,
  },
  tentativasLabel: {
    fontSize: 18,
    color: '#fff',
    textAlign: 'center',
  },
  mensagemContainer: {
    alignItems: 'center',
    marginBottom: 20,
    padding: 15,
    backgroundColor: '#16213e',
    borderRadius: 10,
    width: '100%',
  },
  mensagemVitoria: {
    fontSize: 20,
    color: '#4CAF50',
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 10,
  },
  mensagemDerrota: {
    fontSize: 20,
    color: '#F44336',
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 10,
  },
  palavraCompleta: {
    fontSize: 16,
    color: '#fff',
    textAlign: 'center',
  },
  tecladoContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  tecladoLabel: {
    fontSize: 18,
    color: '#fff',
    marginBottom: 10,
  },
  teclado: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    width: width - 40,
  },
  botaoLetra: {
    width: 40,
    height: 40,
    backgroundColor: '#0f3460',
    borderRadius: 5,
    justifyContent: 'center',
    alignItems: 'center',
    margin: 2,
  },
  botaoDesabilitado: {
    backgroundColor: '#333',
  },
  botaoCorreto: {
    backgroundColor: '#4CAF50',
  },
  botaoErrado: {
    backgroundColor: '#F44336',
  },
  textoBotao: {
    fontSize: 18,
    color: '#fff',
    fontWeight: 'bold',
  },
  letrasUsadasContainer: {
    alignItems: 'center',
    marginBottom: 20,
    width: '100%',
  },
  letrasLabel: {
    fontSize: 18,
    color: '#fff',
    marginBottom: 10,
  },
  letrasCorretasContainer: {
    alignItems: 'center',
    marginBottom: 5,
  },
  letrasIncorretasContainer: {
    alignItems: 'center',
  },
  subLabel: {
    fontSize: 16,
    color: '#fff',
    fontWeight: 'bold',
  },
  letrasTexto: {
    fontSize: 16,
    color: '#ccc',
  },
  botaoReiniciar: {
    backgroundColor: '#e94560',
    paddingHorizontal: 30,
    paddingVertical: 15,
    borderRadius: 10,
  },
  textoReiniciar: {
    fontSize: 18,
    color: '#fff',
    fontWeight: 'bold',
  },
});

export default App;
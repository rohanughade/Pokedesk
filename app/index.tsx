import { Link, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Image, Text, View, StyleSheet, TouchableOpacity, TextInput, FlatList, ActivityIndicator, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

interface Pokemon {
  name: string;
  image: string;
  imageBack: string;
  id: number;
  types: PokemonType[];
}

interface PokemonType {
  type: {
    name: string;
    url: string;
  };
}


const colorByType: Record<string, string> = {
  normal: "#A8A77A",
  fire: "#EE8130",
  water: "#6390F0",
  electric: "#F7D02C",
  grass: "#7AC74C",
  ice: "#96D9D6",
  fighting: "#C22E28",
  poison: "#A33EA1",
  ground: "#E2BF65",
  flying: "#A98FF3",
  psychic: "#F95587",
  bug: "#A6B91A",
  rock: "#B6A136",
  ghost: "#735797",
  dragon: "#6F35FC",
  dark: "#705746",
  steel: "#B7B7CE",
  fairy: "#D685AD",
};

const capitalize = (str: string) => {
  return str.charAt(0).toUpperCase() + str.slice(1);
};

export default function Index() {
  const [pokemon, setPokemon] = useState<Pokemon[]>([]);
  const [searchResult, setSearchResult] = useState<Pokemon | null>(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const[offset, setOffset] = useState(0)
  const [loadingMore, setLoadingMore] = useState(false)

  useEffect(() => {
    fetchPokemon();
  }, []);

  async function fetchPokemon() {
    try {
      const res = await fetch(`https://pokeapi.co/api/v2/pokemon/?limit=20&offset=${offset}`);
      const data = await res.json();

      const detailedPokemon = await Promise.all(
        data.results.map(async (pokemon: any) => {
          const results = await fetch(pokemon.url);
          const details = await results.json();
          return {
            name: details.name,
            image: details.sprites.front_default,
            imageBack: details.sprites.back_default,
            types: details.types,
            id: details.id,
          };
        })
      );
       setPokemon((prev) => {
        const existingIds = new Set(prev.map(p => p.id));
        const uniqueNewPokemon = detailedPokemon.filter(p => !existingIds.has(p.id));
        return [...prev, ...uniqueNewPokemon];
      });      setOffset((prev) => prev + 20);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }

  async function fetchPoke() {
    if(!search) return
    setLoading(true)
    try {
      const res = await fetch(`https://pokeapi.co/api/v2/pokemon/${search.toLowerCase()}`)
      if(!res.ok){
        throw new Error("Not Found");
      }
      const details = await res.json()

      const pokemon:Pokemon={
        name: details.name,
        image: details.sprites.front_default,
        imageBack: details.sprites.back_default,
        types: details.types,
        id: details.id,
      }
      setSearchResult(pokemon)
    } catch (error) {
      Alert.alert("Not Found", "This Pokémon does not exist in the API.");
      setSearchResult(null);
    } finally{
      setLoading(false)
    }
  }
    const loadMorePokemon = () => {
    if (!loadingMore && !searchResult) {
      setLoadingMore(true);
      fetchPokemon();
    }
  }
  let dataToShow = pokemon;

  if (searchResult) {
    dataToShow = [searchResult];
  } else if (search !== "") {
     dataToShow = pokemon.filter((p) =>
      p.name.toLowerCase().includes(search.toLowerCase())
    );
  }
  useEffect(() => {
    if (search === "") {
        setSearchResult(null);
    }
  }, [search]);

  const filteredPokemon = pokemon.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  const renderPokemonCard = ({ item }: { item: Pokemon }) => {
    const typeColor = colorByType[item.types[0].type.name] 

    return (
      // <Link href={{ pathname: "/details", params: { name: item.name } }}  asChild>
        <TouchableOpacity style={[styles.card, { backgroundColor: typeColor }]}
        onPress={()=>router.push({pathname:"/details",params:{name:item.name}})}>
          
          
          <View style={styles.bgCircle} />

          <View style={styles.textContainer}>
            <Text style={styles.cardId}>#{item.id.toString().padStart(3, "0")}</Text>
            <Text style={styles.name}>{capitalize(item.name)}</Text>
            
            <View style={styles.pill}>
              <Text style={styles.typeText}>
                {capitalize(item.types[0].type.name)}
              </Text>
            </View>
          </View>

          
          <View style={styles.imageContainer}>
            <Image
              source={{ uri: item.image }}
              style={styles.image}
              resizeMode="contain" 
            />
          </View>

        </TouchableOpacity>
      // </Link>
    );
  };
  const renderFooter = () => {
    if (!loadingMore) return null;
    return (
        <View style={{ paddingVertical: 20 }}>
            <ActivityIndicator size="small" color="#888" />
        </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.headerContainer}>
        <Text style={styles.heading}>Pokédex</Text>
        <Text style={styles.subHeading}>Search for Pokémon by name</Text>
        
        <View style={styles.searchContainer}>
          <TextInput
            style={styles.searchInput}
            placeholder="Search Charmander..."
            placeholderTextColor="#888"
            value={search}
            onChangeText={setSearch}
            onSubmitEditing={fetchPoke}
          />
        </View>
      </View>

      {loading ? (
        <View style={styles.loader}>
          <ActivityIndicator size="large" color="#333" />
        </View>
      ) : (
        <FlatList
          data={dataToShow}
          keyExtractor={(item) => item.name}
          renderItem={renderPokemonCard}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <Text style={styles.emptyText}>No Pokémon found...</Text>
          }
          onEndReached={loadMorePokemon} 
          onEndReachedThreshold={0.5}    
          ListFooterComponent={renderFooter}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F5F5",
  },
  headerContainer: {
    paddingHorizontal: 20,
    marginBottom: 10,
    paddingTop: 10,
  },
  heading: {
    fontSize: 32,
    fontWeight: "800",
    color: "#333",
  },
  subHeading: {
    fontSize: 14,
    color: "#666",
    marginTop: 4,
    marginBottom: 16,
  },
  searchContainer: {
    backgroundColor: "#FFF",
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  searchInput: {
    fontSize: 16,
    color: "#333",
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 40,
    gap: 16,
  },
  loader: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyText: {
    textAlign: "center",
    marginTop: 40,
    fontSize: 18,
    color: "#888",
  },

  card: {
    flexDirection: "row", 
    alignItems: "center",
    borderRadius: 20,
    padding: 20,
    height: 120,
    marginBottom: 16, 
    overflow: "hidden",
    elevation: 5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  textContainer: {
    flex: 1,
  },
  cardId: {
    color: "rgba(255,255,255,0.6)",
    fontWeight: "bold",
    fontSize: 14,
  },
  name: {
    fontSize: 26,
    fontWeight: "bold",
    color: "#FFF",
    marginBottom: 4,
    textTransform: "capitalize",
  },
  pill: {
    backgroundColor: "rgba(255,255,255,0.25)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    alignSelf: "flex-start",
  },
  typeText: {
    color: "#FFF",
    fontWeight: "bold",
    fontSize: 12,
    textTransform: "capitalize",
  },
  imageContainer: {
    width: 130,
    height: 130,
    justifyContent: "center",
    alignItems: "center",
    marginRight: -20,
    marginBottom: -20,
  },
  bgCircle: {
    position: "absolute",
    right: -30,
    bottom: -30,
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: "rgba(255,255,255,0.15)",
    zIndex: -1,
  },
  image: {
    width: "100%",
    height: "100%",
  },
});
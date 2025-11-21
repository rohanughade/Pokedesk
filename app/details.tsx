import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { View, Text, ActivityIndicator, StyleSheet, TouchableOpacity,Image, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

interface PokemonDetails {
  name: string;
  id: number;
  height: number;
  weight: number;
  types: { type: { name: string } }[];
  sprites: {
    other: {
      "official-artwork": {
        front_default: string;
      };
    };
  };
  stats: {
    base_stat: number;
    stat: {
      name: string;
    };
  }[];
}

const statNames: Record<string, string> = {
  "hp": "HP",
  "attack": "ATK",
  "defense": "DEF",
  "special-attack": "SATK",
  "special-defense": "SDEF",
  "speed": "SPD",
};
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

const capitalize = (str: string) => str.charAt(0).toUpperCase() + str.slice(1);
export default function Details() {
  const { name } = useLocalSearchParams();
  
  const [details, setDetails] = useState<PokemonDetails | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDetails();
  }, [name]);

  const fetchDetails = async () => {
    try {
      const response = await fetch(`https://pokeapi.co/api/v2/pokemon/${name}`);
      const data = await response.json();
      setDetails(data);
    } catch (error) {
      console.error("Error fetching details:", error);
    } finally {
      setLoading(false);
    }
  };



  if (loading || !details) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#333" />
      </View>
    );
  }
  const typeName = details.types[0].type.name
  const mainColor = colorByType[typeName] || "#A8A878"


  return (
    <View style={[styles.container,{backgroundColor:mainColor}]}>
        <SafeAreaView edges={['top', 'left', 'right']}style = {styles.safeArea}>
            <View style ={styles.header}>
            <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={28} color="white" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{capitalize(details.name)}</Text>

          <Text style={styles.headerId}>#{details.id.toString().padStart(3, "0")}</Text>
          

            </View>

            <View style={styles.imageWrapper}>
          <Image
            source={{ uri: details.sprites.other["official-artwork"].front_default }}
            style={styles.image}
            resizeMode="contain"
          />
        </View>
            <View style={styles.bottomSheet}>
          <ScrollView>
            <View style={styles.typeContainer}>
              {details.types.map((t) => (
                <View key={t.type.name} style={[styles.pill, { backgroundColor: colorByType[t.type.name] }]}>
                  <Text style={styles.typeText}>{capitalize(t.type.name)}</Text>
                </View>
              ))}
            </View>
            <Text style={[styles.sectionTitle, { color: mainColor }]}>About</Text>
            <View style={styles.row}>
              <View style={styles.dataItem}>
                <Text style={styles.dataLabel}>Weight</Text>
                <Text style={styles.dataValue}>{details.weight / 10} kg</Text>
              </View>
              <View style={styles.dataItem}>
                <Text style={styles.dataLabel}>Height</Text>
                <Text style={styles.dataValue}>{details.height / 10} m</Text>
              </View>
            </View>
         <Text style={[styles.sectionTitle, { color: mainColor }]}>Base Stats</Text>
         <View style={styles.statsContainer}>
              {details.stats.map((stat) => {
                const statName = statNames[stat.stat.name] || stat.stat.name;
                const widthPercent = Math.min(stat.base_stat, 100); 
                
                return (
                  <View key={stat.stat.name} style={styles.statRow}>
                    <Text style={styles.statLabel}>{statName}</Text>
                    <Text style={styles.statValue}>{stat.base_stat}</Text>
                    
                    
                    <View style={styles.progressBarBackground}>
                      <View style={[
                        styles.progressBarFill, 
                        { width: `${widthPercent}%`, backgroundColor: mainColor }
                      ]} />
                    </View>
                  </View>
                );
              })}
            </View>

          </ScrollView>
        </View>
        

        </SafeAreaView>

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
   
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  text: {
    fontSize: 20,
    marginBottom: 10,
  },
  safeArea:{
    flex:1
  },
  header:{
    flexDirection:"row",
    alignItems:"center",
    justifyContent:"space-between",
    paddingHorizontal: 20,
    height: 50,
    marginBottom: 10,
  },
  backButton:{
    width: 40,
    zIndex: 10,
  },
  headerTitle:{
    color: "white",
    fontSize: 22,
    fontWeight: "bold",
    textAlign: "center",
    position: "absolute",
    left: 0,
    right: 0,
    zIndex: -1,
  },
  headerId:{
    color: "white",
    fontSize: 18,
    fontWeight: "bold",
    textAlign: "right",
    width: 40,
  },
  bottomSheet:{
   flex: 1,
    backgroundColor: "white",
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    paddingHorizontal: 20,
    paddingTop: 60,
  },
 imageWrapper: {
    alignItems: "center",
    zIndex: 1,         
    marginBottom: -50, 
  },
  image: {
    width: 250,
    height: 250,
  },
  typeContainer:{
    flexDirection:"row",
    justifyContent:"center",
    gap:10,
    marginBottom:20
  },
  pill:{
    paddingHorizontal:16,
    paddingVertical:6,
    borderRadius:20
  },
  typeText:{
    fontSize:14,
    color:'white',
    fontWeight:"bold"
  },
  row:{
flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: 20,
  },
  sectionTitle:{
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 15,
    marginTop: 10,
  },
  dataValue:{
    fontSize: 18,
    fontWeight: "500",
    color: "#333",
  },
  dataItem:{
    alignItems: "center",
  },
  dataLabel:{
   color: "#888",
    marginBottom: 4,
  },
  statsContainer:{
    gap: 12,
  },
  statRow:{
flexDirection: "row",
    alignItems: "center",
  },
  statLabel:{
    width: 40,
    fontSize: 14,
    fontWeight: "bold",
    color: "#666",

  },
  statValue:{
    width: 40,
    fontSize: 14,
    color: "#333",
    textAlign: "right",
    marginRight: 10,

  },
  progressBarBackground:{
    flex: 1,
    height: 6,
    backgroundColor: "#eee", 
    borderRadius: 5,
    overflow: "hidden",

  },
  progressBarFill:{
    height: "100%",
    borderRadius: 5,
  }

});
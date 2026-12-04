import React, { useRef, useState } from 'react';
import {View,Text,TextInput,Pressable,FlatList,StyleSheet,SafeAreaView} from 'react-native';
type Categorie = 'Cours' | 'Transport' | 'Vie';
type Depense = {
  id: number;
  libelle: string;
  montant: number;
  categorie: Categorie;
  validee: boolean;
};
export default function App() {
  const budget = 200;
  const [depenses, setDepenses] = useState<Depense[]>([
    { id: 1, libelle: 'Cahier', montant: 35, categorie: 'Cours', validee: true },
    { id: 2, libelle: 'Transport', montant: 20, categorie: 'Transport', validee: false },
    { id: 3, libelle: 'Livre', montant: 120, categorie: 'Cours', validee: true },
    { id: 4, libelle: 'Café', montant: 15, categorie: 'Vie', validee: false },
  ]);
  const prochainId = useRef(5);
  const [libelle, setLibelle] = useState('');
  const [montant, setMontant] = useState('');
  const [categorie, setCategorie] = useState<Categorie>('Cours');
  const [erreur, setErreur] = useState('');
  const [idModification, setIdModification] = useState<number | null>(null);
  const [filtre, setFiltre] = useState<'Toutes' | 'En attente'>('Toutes');
  const nombre = depenses.length;
  const total = depenses.reduce(
    (somme, d) => somme + d.montant, 0
  );
  const totalValide = depenses.reduce(
    (somme, d) => d.validee ? somme + d.montant : somme, 0
  );
  const totalAttente = depenses.reduce(
    (somme, d) => !d.validee ? somme + d.montant : somme, 0
  );
  const reste = budget - total;
  const validerFormulaire = () => {
    const nom = libelle.trim();
    const prixTexte = montant.trim().replace(',', '.');
    if (nom === '') {
      setErreur('Le libellé est obligatoire');
      return false;
    }
    if (!/^\d+(\.\d{1,2})?$/.test(prixTexte)) {
      setErreur('Montant invalide : maximum 2 décimales');
      return false;
    }
    const prix = Number(prixTexte);
    if (prix <= 0 || !Number.isFinite(prix)) {
      setErreur('Le montant doit être supérieur à 0');
      return false;
    }
    setErreur('');
    return true;
  };
  const annulerModification = () => {
    setIdModification(null);
    setLibelle('');
    setMontant('');
    setCategorie('Cours');
    setErreur('');
  };
  const enregistrerDepense = () => {
    if (!validerFormulaire()) return;
    const nom = libelle.trim();
    const prix = Number(montant.trim().replace(',', '.'));
    if (idModification !== null) {
      setDepenses(prev =>
        prev.map(d =>
          d.id === idModification
            ? { ...d, libelle: nom, montant: prix, categorie }
            : d
        )
      );
      annulerModification();
    } else {
      const nouvelleDepense: Depense = {
        id: prochainId.current++,
        libelle: nom,
        montant: prix,
        categorie,
        validee: false,
      };
      setDepenses(prev => [...prev, nouvelleDepense]);
      setLibelle('');
      setMontant('');
      setCategorie('Cours');
      setErreur('');
    }
  };
  const changerStatut = (id: number) => {
    setDepenses(prev =>
      prev.map(d =>
        d.id === id ? { ...d, validee: !d.validee } : d
      )
    );
  };
  const supprimerDepense = (id: number) => {
    setDepenses(prev => prev.filter(d => d.id !== id));
    if (id === idModification) {
      annulerModification();
    }
  };
  const modifierDepense = (d: Depense) => {
    setIdModification(d.id);
    setLibelle(d.libelle);
    setMontant(String(d.montant));
    setCategorie(d.categorie);
    setErreur('');
  };
  const depensesFiltrees =
    filtre === 'Toutes'
      ? depenses
      : depenses.filter(d => !d.validee);
  const renderDepense = ({ item }: { item: Depense }) => (
    <View style={styles.carte}>
      <Text style={styles.nom}>
        {item.libelle} : {item.montant} MAD
      </Text>
      <Text>{item.categorie}</Text>
      <Text style={{ color: item.validee ? 'green' : 'orange' }}>
        {item.validee ? 'Validée' : 'En attente'}
      </Text>
      <View style={styles.ligne}>
        <Pressable onPress={() => changerStatut(item.id)}>
          <Text style={styles.bouton}>
            {item.validee ? 'En attente' : 'Valider'}
          </Text>
        </Pressable>
        <Pressable onPress={() => modifierDepense(item)}>
          <Text style={styles.bouton}>Modifier</Text>
        </Pressable>
        <Pressable onPress={() => supprimerDepense(item.id)}>
          <Text style={styles.bouton}>Supprimer</Text>
        </Pressable>
      </View>
    </View>
  );
  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        data={depensesFiltrees}
        keyExtractor={item => item.id.toString()}
        renderItem={renderDepense}
        contentContainerStyle={styles.contenu}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={
          <View>
            <Text style={styles.titre}>CampusBudget</Text>
            <Text style={styles.sousTitre}>Mes dépenses étudiantes</Text>
            <View style={styles.carte}>
              <Text>Total : {total} MAD</Text>
              <Text>Nombre : {nombre}</Text>
              <Text>Validé : {totalValide} MAD</Text>
              <Text>En attente : {totalAttente} MAD</Text>
              <Text>
                {reste >= 0
                  ? `Budget restant : ${reste} MAD`
                  : `Budget dépassé de ${Math.abs(reste)} MAD`}
              </Text>
            </View>
            <Text style={styles.titreForm}>
              {idModification !== null
                ? 'Modifier une dépense'
                : 'Nouvelle dépense'}
            </Text>
            <TextInput
              style={styles.input}
              placeholder="Libellé"
              value={libelle}
              onChangeText={setLibelle}
            />
            <TextInput
              style={styles.input}
              placeholder="Montant"
              value={montant}
              onChangeText={setMontant}
              keyboardType="decimal-pad"
            />
            <Text>Catégorie :</Text>
            <View style={styles.ligne}>
              {(['Cours', 'Transport', 'Vie'] as Categorie[]).map(cat => (
                <Pressable
                  key={cat}
                  onPress={() => setCategorie(cat)}
                >
                  <Text style={{ color: categorie === cat ? 'blue' : 'black' }}>
                    {cat}
                  </Text>
                </Pressable>
              ))}
            </View>
            {erreur !== '' && (
              <Text style={{ color: 'red' }}>{erreur}</Text>
            )}
            <Pressable
              style={styles.boutonPrincipal}
              onPress={enregistrerDepense}
            >
              <Text style={styles.texteBlanc}>
                {idModification !== null ? 'Enregistrer' : 'Ajouter'}
              </Text>
            </Pressable>
            {idModification !== null && (
              <Pressable onPress={annulerModification}>
                <Text style={styles.bouton}>Annuler</Text>
              </Pressable>
            )}
            <Text style={styles.titreForm}>Mes dépenses</Text>
            <View style={styles.ligne}>
              <Pressable onPress={() => setFiltre('Toutes')}>
                <Text style={styles.bouton}>Toutes</Text>
              </Pressable>
              <Pressable onPress={() => setFiltre('En attente')}>
                <Text style={styles.bouton}>En attente</Text>
              </Pressable>
            </View>
          </View>
        }
        ListEmptyComponent={
          <Text>Aucune dépense disponible</Text>
        }
      />
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  container: {flex: 1,backgroundColor: '#f2f2f2'},
  contenu: {padding: 15},
  titre: {fontSize: 25,fontWeight: 'bold',color: '#073B83',textAlign: 'center',marginVertical: 10},
  sousTitre: {textAlign: 'center',marginBottom: 15},
  titreForm: {fontSize: 18,fontWeight: 'bold',marginVertical: 12},
  carte: {backgroundColor: 'white',padding: 12,marginVertical: 6,borderRadius: 8},
  nom: {fontWeight: 'bold',fontSize: 16},
  input: {backgroundColor: 'white',borderWidth: 1,borderColor: '#ccc',padding: 10,marginVertical: 5,borderRadius: 6},
  ligne: {flexDirection: 'row',justifyContent: 'space-around',alignItems: 'center',marginVertical: 10},
  bouton: {color: '#073B83',fontWeight: 'bold',padding: 5},
  boutonPrincipal: {backgroundColor: '#073B83',padding: 12,alignItems: 'center',borderRadius: 6,marginVertical: 10},
  texteBlanc: {color: 'white',fontWeight: 'bold'},
});

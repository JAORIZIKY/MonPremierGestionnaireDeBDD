const express = require("express")
const app = express()

// Integration de bdd
const mysql = require("mysql2")
const myconnection = require("express-myconnection")
const connection = require("express-myconnection")

const configBdd = {
    host: "localhost",
    user: "root",
    password: "",
    database: "bdd_musique",
    port: 3306
}

app.use(myconnection(mysql, configBdd, "pool"))

app.set("view engine", "ejs")
app.set("views", "frontend")


app.use(express.static("frontend"))

app.use(express.urlencoded({extended: false}))

app.get("/", (requette, reponse) => {
    
    // Utilisation de requette
    requette.getConnection((erreur, connection) => {
        if (erreur){
            console.log(erreur)   
        }else{
            connection.query("Select * from t_artiste",[], (erreur, resultat) =>{ // [] on veut envoyer vers le code SQL
                if(erreur){
                    console.log(erreur)
                }else{                    
                                        
                    requette.getConnection((erreur, connection) => {
                        if (erreur){
                            console.log(erreur)   
                        }else{
                            connection.query("Select Column_name from information_schema.columns where table_name = 't_artiste'",[], (erreur, resultat2) =>{ // [] on veut envoyer vers le code SQL
                                if(erreur){
                                    console.log(erreur)
                                }else{              
                                    reponse.render("index", {resultat, resultat2})
                 
                                }
                            }) 
                            
                        }
                    })



                }
            }) 
            
        }
    })



   
    
})
app.post("/save", (requette, reponse) => {
    let donnee = requette.body
    let casParDonnee = []


    requette.getConnection((erreur, connection) => {
        if (erreur){
            console.log(erreur)
            
        }
        else{
            connection.query(`Select Column_name from information_schema.columns
                 where table_name = 't_artiste'`, [], 
                (erreur, resultat) => {
                    if (erreur){
                        console.log(erreur)
                    }
                    else{
                        let nomColonne = ""
                        for (let i = 0; i < resultat.length; i++){
                            nomColonne += resultat[i].COLUMN_NAME + ", "
                        }
                        for (let i = 0; i < resultat.length; i++){
                            casParDonnee.push(donnee[resultat[i].COLUMN_NAME])
                        }
                        nomColonne = nomColonne.slice(0, -2) 
                        requette.getConnection((erreur, connection) => {
                            if (erreur){
                                console.log(erreur)
                                
                            }
                            else{   
                                connection.query("Insert into t_artiste(" + nomColonne + ") values (" + casParDonnee.map(() => '?').join(', ') + ")", casParDonnee, 
                                    (erreur, resultat2) => {
                                        if (erreur){
                                            console.log(erreur)
                                        }
                                        
                                    }
                                )
                            }
                        })                        
                        
                        

                        reponse.redirect("/")
                    }
                }
            )
        }
    })
   
    
})

app.get("/supprimer/:identifiant", (requette, reponse) => {
        let id = requette.params.identifiant
        
        requette.getConnection((erreur, connection) => {
            if (erreur){
                console.log(erreur)
                
            }else{
                connection.query("Delete from t_artiste where id=?", [id], (erreur, resultat) => {
                    if (erreur){
                        console.log(erreur)
                        
                    }else{
                        reponse.redirect("/")
                    }
                })
            }
        })
    })



app.get("/supprimerColonne/:numberColonne", (requette, reponse) => {
        let id1 = requette.params.numberColonne
        
        requette.getConnection((erreur, connection) => {
            if (erreur){
                console.log(erreur)
                
            }else{
                connection.query(`Alter table t_artiste drop column ${id1} `,  [], (erreur, resultat) => {
                    if (erreur){
                        console.log(erreur)
                        
                    }else{
                        reponse.redirect("/")
                    }
                })
            }
        })
    })




app.post("/modifier", (requette, reponse) => {
        let donnee1 = requette.body
        let casParDonnee1 = []
        
        
    requette.getConnection((erreur, connection) => {
        if (erreur){
            console.log(erreur)
            
        }
        else{
            
            connection.query("Select Column_name from information_schema.columns where table_name = 't_artiste'", [], 
                (erreur, resultat) => {
                    if (erreur){
                        console.log(erreur)
                    }
                    else{
                        let nomColonne1 = ""
                        for (let i = 0; i < resultat.length; i++){
                            nomColonne1 += resultat[i].COLUMN_NAME + " = ?, "
                        }
                        for (let i = 0; i < resultat.length; i++){
                           
                            casParDonnee1.push(donnee1[resultat[i].COLUMN_NAME+"1"])
                           
                        }
                       casParDonnee1.push(donnee1.id1)
                        nomColonne1 = nomColonne1.slice(0, -2)                         
                        console.log(casParDonnee1)
                        console.log(nomColonne1)
                        
                        
                    requette.getConnection((erreur, connection) => {
                        if (erreur){
                            console.log(erreur)
                            
                        }
                        
                        
                        else{  
                            connection.query("update t_artiste set " +  nomColonne1   +"where id = ?", casParDonnee1, 
                                (erreur, resultat2) => {
                                    if (erreur){
                                        console.log(erreur)
                                    }
                                
                                }
                            )
                        }
                    })

                        
                        
                        reponse.redirect("/")
                    }
                }
            )
        }
    })
})


app.post("/ajoutcolonne", (requette, reponse) => {
    let {nomColonne, choixType, nombrecar, typeDonnee} = requette.body
    console.log(nomColonne)
    console.log(choixType)
    console.log(nombrecar)
    
    console.log(typeDonnee)
    
        requette.getConnection((erreur, connection) => {
            if (erreur){
                console.log(erreur)
                
            }else{
                connection.query(`ALTER TABLE t_artiste ADD ${nomColonne} ${typeDonnee}`, [], (erreur, resultat) => {
                    if (erreur){
                        console.log(erreur)
                        
                    }else{
                        reponse.redirect("/")
                    }
                })
            }
        })    
})







// Table t_chanson


app.get("/PourT_chanson", (requette, reponse) => {
    
    // Utilisation de requette
    requette.getConnection((erreur, connection) => {
        if (erreur){
            console.log(erreur)   
        }else{
            connection.query("Select * from t_chanson",[], (erreur, resultat) =>{ // [] on veut envoyer vers le code SQL
                if(erreur){
                    console.log(erreur)
                }else{                    
                                        
                    requette.getConnection((erreur, connection) => {
                        if (erreur){
                            console.log(erreur)   
                        }else{
                            connection.query("Select Column_name from information_schema.columns where table_name = 't_chanson'",[], (erreur, resultat2) =>{ // [] on veut envoyer vers le code SQL
                                if(erreur){
                                    console.log(erreur)
                                }else{              
                                    reponse.render("t_chanson", {resultat, resultat2})
                 
                                }
                            }) 
                            
                        }
                    })



                }
            }) 
            
        }
    })



   
    
})
app.post("/savePourT_chanson", (requette, reponse) => {
    let donnee = requette.body
    let casParDonnee = []


    requette.getConnection((erreur, connection) => {
        if (erreur){
            console.log(erreur)
            
        }
        else{
            connection.query(`Select Column_name from information_schema.columns
                 where table_name = 't_chanson'`, [], 
                (erreur, resultat) => {
                    if (erreur){
                        console.log(erreur)
                    }
                    else{
                        let nomColonne = ""
                        for (let i = 0; i < resultat.length; i++){
                            nomColonne += resultat[i].COLUMN_NAME + ", "
                        }
                        for (let i = 0; i < resultat.length; i++){
                            casParDonnee.push(donnee[resultat[i].COLUMN_NAME])
                        }
                        nomColonne = nomColonne.slice(0, -2) 
                        requette.getConnection((erreur, connection) => {
                            if (erreur){
                                console.log(erreur)
                                
                            }
                            else{   
                                console.log(nomColonne)
                                console.log(casParDonnee)
                                
                                
                                connection.query("Insert into t_chanson(" + nomColonne + ") values (" + casParDonnee.map(() => '?').join(', ') + ")", casParDonnee, 
                                    (erreur, resultat2) => {
                                        if (erreur){
                                            console.log(erreur)
                                        }
                                        
                                    }
                                )
                            }
                        })                        
                        
                        

                        reponse.redirect("/PourT_chanson")
                    }
                }
            )
        }
    })
   
    
})

app.get("/supprimerPourT_chanson/:identifiant", (requette, reponse) => {
        let id = requette.params.identifiant
        
        requette.getConnection((erreur, connection) => {
            if (erreur){
                console.log(erreur)
                
            }else{
                connection.query("Delete from t_chanson where id=?", [id], (erreur, resultat) => {
                    if (erreur){
                        console.log(erreur)
                        
                    }else{
                        reponse.redirect("/PourT_chanson")
                    }
                })
            }
        })
    })



app.get("/supprimerColonnePourT_chanson/:numberColonne", (requette, reponse) => {
        let id1 = requette.params.numberColonne
        
        requette.getConnection((erreur, connection) => {
            if (erreur){
                console.log(erreur)
                
            }else{
                connection.query(`Alter table t_chanson drop column ${id1} `,  [], (erreur, resultat) => {
                    if (erreur){
                        console.log(erreur)
                        
                    }else{
                        reponse.redirect("/PourT_chanson")
                    }
                })
            }
        })
    })




app.post("/modifierPourT_chanson", (requette, reponse) => {
        let donnee1 = requette.body
        let casParDonnee1 = []
        
        
    requette.getConnection((erreur, connection) => {
        if (erreur){
            console.log(erreur)
            
        }
        else{
            
            connection.query("Select Column_name from information_schema.columns where table_name = 't_chanson'", [], 
                (erreur, resultat) => {
                    if (erreur){
                        console.log(erreur)
                    }
                    else{
                        let nomColonne1 = ""
                        for (let i = 0; i < resultat.length; i++){
                            nomColonne1 += resultat[i].COLUMN_NAME + " = ?, "
                        }
                        for (let i = 0; i < resultat.length; i++){
                           
                            casParDonnee1.push(donnee1[resultat[i].COLUMN_NAME+"1"])
                           
                        }
                       casParDonnee1.push(donnee1.id1)
                        nomColonne1 = nomColonne1.slice(0, -2)                         
                        console.log(casParDonnee1)
                        console.log(nomColonne1)
                        
                        
                    requette.getConnection((erreur, connection) => {
                        if (erreur){
                            console.log(erreur)
                            
                        }
                        
                        
                        else{  
                            connection.query("update t_chanson set " +  nomColonne1   +"where id = ?", casParDonnee1, 
                                (erreur, resultat2) => {
                                    if (erreur){
                                        console.log(erreur)
                                    }
                                
                                }
                            )
                        }
                    })

                        
                        
                        reponse.redirect("/PourT_chanson")
                    }
                }
            )
        }
    })
})


app.post("/ajoutcolonnePourT_chanson", (requette, reponse) => {
    let {nomColonne, choixType, nombrecar, typeDonnee} = requette.body
    console.log(nomColonne)
    console.log(choixType)
    console.log(nombrecar)
    
    console.log(typeDonnee)
    
        requette.getConnection((erreur, connection) => {
            if (erreur){
                console.log(erreur)
                
            }else{
                connection.query(`ALTER TABLE t_chanson ADD ${nomColonne} ${typeDonnee}`, [], (erreur, resultat) => {
                    if (erreur){
                        console.log(erreur)
                        
                    }else{
                        reponse.redirect("/PourT_chanson")
                    }
                })
            }
        })    
})



app.listen(3005)
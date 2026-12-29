package eu.planpotager.PlanPotager.garden.domain;

public enum PlantState {
    A_PLANTER,
    PLANTEE,
    A_RECOLTER,
    RECOLTEE;

    // Un seul pas a la fois : en avant, ou en arriere pour corriger une erreur.
    // RECOLTEE est definitif : la plante est alors archivee et retiree du potager.
    public boolean canTransitionTo(PlantState next) {
        return this != RECOLTEE && Math.abs(next.ordinal() - this.ordinal()) == 1;
    }
}

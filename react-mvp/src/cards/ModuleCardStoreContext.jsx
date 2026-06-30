import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from "react";

import { mvpSeed } from "../data/mvp-seed.mjs";
import { ROLES } from "../domain/module-card.model.mjs";
import {
  buildAssignedModuleCard,
  getNextLocalCardNumber,
} from "./module-card-actions.mjs";

const ModuleCardStoreContext = createContext(null);
const defaultClient = mvpSeed.users.find((user) => user.role === ROLES.CLIENT);

export function ModuleCardStoreProvider({ children }) {
  const [moduleCards, setModuleCards] = useState(() => [...mvpSeed.moduleCards]);
  const [comments] = useState(() => [...mvpSeed.comments]);
  const [activities, setActivities] = useState(() => [...mvpSeed.activities]);
  const nextLocalCardNumber = useRef(getNextLocalCardNumber(mvpSeed.moduleCards));

  const createAssignedModuleCard = useCallback((input, createdBy) => {
    const result = buildAssignedModuleCard({
      clientId: defaultClient.id,
      createdBy,
      input,
      nextNumber: nextLocalCardNumber.current,
    });

    nextLocalCardNumber.current += 1;
    setModuleCards((currentCards) => [...currentCards, result.card]);
    setActivities((currentActivities) => [...currentActivities, result.activity]);

    return result;
  }, []);

  const value = useMemo(
    () => ({
      activities,
      comments,
      createAssignedModuleCard,
      moduleCards,
    }),
    [activities, comments, createAssignedModuleCard, moduleCards],
  );

  return (
    <ModuleCardStoreContext.Provider value={value}>
      {children}
    </ModuleCardStoreContext.Provider>
  );
}

export function useModuleCardStore() {
  const context = useContext(ModuleCardStoreContext);

  if (!context) {
    throw new Error("useModuleCardStore must be used within ModuleCardStoreProvider");
  }

  return context;
}
